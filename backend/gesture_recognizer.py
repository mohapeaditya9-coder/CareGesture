"""
CareGesture — Main Hand Gesture Recognition Module (OpenCV + MediaPipe + ML)
--------------------------------------------------------------------------
Captures webcam input via OpenCV, extracts 21 hand landmarks using MediaPipe,
classifies the gesture using either:
  1. The trained scikit-learn ML model (`backend/models/gesture_classifier.joblib`), OR
  2. The initial geometric rule-based landmark classifier (`features.py`) if
     no trained model file exists yet.

Recognizes and maps 5 required comfortable gestures + neutral resting state:
  - Open palm             -> Assistance (patient needs help)
  - Thumb & little finger -> Water      (patient requests water)
  - Bunched fingertips    -> Food       (patient requests food)
  - Thumbs-up             -> Comfort    (patient needs to be made comfortable)
  - Closed fist           -> Discomfort (patient indicates discomfort)
  - Relaxed hand          -> Neutral    (no request emitted)

Usage:
  Live webcam demo:   python backend/gesture_recognizer.py
  No-camera selftest: python backend/gesture_recognizer.py --demo

IMPORTANT:
Internship prototype for basic communication ONLY.
Must NOT be used for emergency alerts or clinical decisions.
"""

import argparse
import json
import sys
import time
from collections import Counter, deque
from pathlib import Path
from typing import Deque, Optional, Tuple

from features import classify_landmarks_rule_based, normalize_landmarks
from gesture_mapping import (
    CORE_GESTURE_IDS,
    DISCLAIMER,
    GESTURE_DEFINITIONS,
    map_gesture_to_request,
)

DEFAULT_MODEL_PATH = Path(__file__).parent / "models" / "gesture_classifier.joblib"


class GestureRecognizer:
    """
    Core CareGesture recognizer supporting:
      - Trained scikit-learn ML classifier (joblib pipeline)
      - Initial rule-based fallback classifier before model training
      - Majority-vote smoothing + stability hold timer + cooldown pause
    """

    def __init__(
        self,
        model_path: Optional[Path] = DEFAULT_MODEL_PATH,
        confidence_threshold: float = 0.65,
        smoothing_window: int = 7,
        hold_duration_sec: float = 1.5,
        cooldown_sec: float = 4.0,
    ) -> None:
        self.confidence_threshold = confidence_threshold
        self.hold_duration_sec = hold_duration_sec
        self.cooldown_sec = cooldown_sec
        self.recent_preds: Deque[str] = deque(maxlen=max(1, smoothing_window))

        self.ml_bundle = None
        self.mode = "rule-based (initial fallback)"
        if model_path and Path(model_path).exists():
            try:
                import joblib

                bundle = joblib.load(model_path)
                if isinstance(bundle, dict) and "model" in bundle:
                    self.ml_bundle = bundle
                    self.mode = f"ML ({bundle.get('model_name', 'scikit-learn')})"
            except Exception as exc:
                print(f"[Warning] Could not load ML model ({exc}); using rule-based fallback.")

        self._candidate_id = "relaxed_hand"
        self._candidate_since = 0.0
        self._cooldown_until = 0.0
        self._last_confirmed: Optional[dict] = None
        self._last_confirmed_until = 0.0

    def predict_raw(self, landmarks) -> Tuple[str, float]:
        """Classify a single frame's 21 landmarks into (gesture_id, confidence)."""
        if self.ml_bundle is not None:
            vec = normalize_landmarks(landmarks)
            model = self.ml_bundle["model"]
            if hasattr(model, "predict_proba"):
                probs = model.predict_proba([vec])[0]
                best_idx = int(max(range(len(probs)), key=lambda i: probs[i]))
                label = str(model.classes_[best_idx])
                conf = float(probs[best_idx])
                if conf < self.confidence_threshold:
                    return "relaxed_hand", conf
                return label, conf
            return str(model.predict([vec])[0]), 1.0

        return classify_landmarks_rule_based(landmarks), 1.0

    def process_landmarks(self, landmarks, now: Optional[float] = None) -> dict:
        """
        Update temporal smoothing, hold timer, and cooldown state.
        Returns a structured status dictionary for display or API integration.
        """
        now = time.monotonic() if now is None else now

        if now < self._last_confirmed_until and self._last_confirmed is not None:
            return {
                "state": "confirmed",
                "gesture_id": self._last_confirmed["gesture_id"],
                "confidence": 1.0,
                "hold_progress": 1.0,
                "request": self._last_confirmed,
                "emitted": None,
            }

        if not landmarks:
            self.recent_preds.clear()
            self._candidate_id = "relaxed_hand"
            self._candidate_since = 0.0
            return {
                "state": "no_hand",
                "gesture_id": "relaxed_hand",
                "confidence": 0.0,
                "hold_progress": 0.0,
                "request": map_gesture_to_request("relaxed_hand"),
                "emitted": None,
            }

        raw_id, confidence = self.predict_raw(landmarks)
        self.recent_preds.append(raw_id)
        smoothed_id = Counter(self.recent_preds).most_common(1)[0][0]

        if now < self._cooldown_until:
            return {
                "state": "cooldown",
                "gesture_id": smoothed_id,
                "confidence": confidence,
                "hold_progress": 0.0,
                "request": map_gesture_to_request(smoothed_id),
                "emitted": None,
            }

        if smoothed_id == "relaxed_hand":
            self._candidate_id = "relaxed_hand"
            self._candidate_since = 0.0
            return {
                "state": "idle",
                "gesture_id": "relaxed_hand",
                "confidence": confidence,
                "hold_progress": 0.0,
                "request": map_gesture_to_request("relaxed_hand"),
                "emitted": None,
            }

        if smoothed_id != self._candidate_id:
            self._candidate_id = smoothed_id
            self._candidate_since = now
            return {
                "state": "holding",
                "gesture_id": smoothed_id,
                "confidence": confidence,
                "hold_progress": 0.0,
                "request": map_gesture_to_request(smoothed_id),
                "emitted": None,
            }

        elapsed = now - self._candidate_since
        progress = min(1.0, elapsed / max(0.2, self.hold_duration_sec))
        req = map_gesture_to_request(smoothed_id)

        if progress >= 1.0:
            self._last_confirmed = req
            self._last_confirmed_until = now + 2.2
            self._cooldown_until = now + max(1.0, self.cooldown_sec)
            self._candidate_id = "relaxed_hand"
            self._candidate_since = 0.0
            return {
                "state": "confirmed",
                "gesture_id": smoothed_id,
                "confidence": confidence,
                "hold_progress": 1.0,
                "request": req,
                "emitted": req,
            }

        return {
            "state": "holding",
            "gesture_id": smoothed_id,
            "confidence": confidence,
            "hold_progress": progress,
            "request": req,
            "emitted": None,
        }


def _make_synthetic_pose(pose_id: str):
    """Build synthetic 21-point MediaPipe-style landmarks for --demo self-testing."""
    pts = [(0.5, 0.82, 0.0)] * 21
    # Helper to place a finger along a direction from MCP -> PIP -> DIP -> TIP
    def set_finger(mcp_i, mcp, extended=True, dx=0.0):
        x, y = mcp
        if extended:
            pts[mcp_i] = (x, y, 0.0)
            pts[mcp_i + 1] = (x + dx * 0.35, y - 0.11, 0.0)
            pts[mcp_i + 2] = (x + dx * 0.7, y - 0.21, 0.0)
            pts[mcp_i + 3] = (x + dx, y - 0.30, 0.0)
        else:
            pts[mcp_i] = (x, y, 0.0)
            pts[mcp_i + 1] = (x, y - 0.03, 0.0)
            pts[mcp_i + 2] = (x, y + 0.05, 0.0)
            pts[mcp_i + 3] = (x, y + 0.09, 0.0)

    # Default palm base
    base_mcp = {5: (0.42, 0.56), 9: (0.50, 0.54), 13: (0.58, 0.56), 17: (0.65, 0.60)}

    if pose_id == "open_palm":
        pts[1:5] = [(0.38, 0.74, 0.0), (0.33, 0.66, 0.0), (0.28, 0.59, 0.0), (0.24, 0.52, 0.0)]
        for idx, mcp in base_mcp.items():
            set_finger(idx, mcp, extended=True)
    elif pose_id == "thumb_pinky":
        pts[1:5] = [(0.38, 0.74, 0.0), (0.30, 0.67, 0.0), (0.23, 0.60, 0.0), (0.16, 0.54, 0.0)]
        set_finger(5, base_mcp[5], extended=False)
        set_finger(9, base_mcp[9], extended=False)
        set_finger(13, base_mcp[13], extended=False)
        set_finger(17, base_mcp[17], extended=True, dx=0.10)
    elif pose_id == "bunched_tips":
        pts[1:5] = [(0.42, 0.70, 0.0), (0.44, 0.60, 0.0), (0.47, 0.50, 0.0), (0.50, 0.42, 0.0)]
        for idx, (mx, my) in base_mcp.items():
            pts[idx] = (mx, my, 0.0)
            pts[idx + 1] = ((mx + 0.50) / 2, my - 0.05, 0.0)
            pts[idx + 2] = (0.50 + (mx - 0.50) * 0.2, 0.44, 0.0)
            pts[idx + 3] = (0.50 + (mx - 0.50) * 0.1, 0.41, 0.0)
    elif pose_id == "thumbs_up":
        pts[1:5] = [(0.42, 0.70, 0.0), (0.42, 0.58, 0.0), (0.42, 0.45, 0.0), (0.42, 0.34, 0.0)]
        for idx, mcp in base_mcp.items():
            set_finger(idx, mcp, extended=False)
    elif pose_id == "closed_fist":
        pts[1:5] = [(0.42, 0.73, 0.0), (0.45, 0.69, 0.0), (0.50, 0.67, 0.0), (0.54, 0.68, 0.0)]
        for idx, mcp in base_mcp.items():
            set_finger(idx, mcp, extended=False)
    else:  # relaxed_hand (neutral)
        pts[1:5] = [(0.40, 0.74, 0.0), (0.37, 0.68, 0.0), (0.35, 0.63, 0.0), (0.34, 0.59, 0.0)]
        set_finger(5, base_mcp[5], extended=True)
        set_finger(9, base_mcp[9], extended=False)
        set_finger(13, base_mcp[13], extended=False)
        set_finger(17, base_mcp[17], extended=False)

    return pts


def run_demo_selftest(recognizer: GestureRecognizer) -> int:
    print("=== CareGesture Backend Self-Test (--demo) ===")
    print(f"Classifier mode: {recognizer.mode}")
    print(DISCLAIMER)
    print("\nTesting all 5 core gestures + neutral pose:")
    all_ok = True
    for g in GESTURE_DEFINITIONS:
        lms = _make_synthetic_pose(g.gesture_id)
        pred_id, conf = recognizer.predict_raw(lms)
        mapped = map_gesture_to_request(pred_id)
        ok = pred_id == g.gesture_id
        all_ok = all_ok and ok
        status = "PASS" if ok else "FAIL"
        print(
            f"  [{status}] Expected {g.gesture_id:<14} -> Got {pred_id:<14} "
            f"(conf={conf:.2f}) | Request: {mapped['request_label']} ({mapped['request_message']})"
        )

    # Also verify hold-stability emission on a core gesture
    sample_lms = _make_synthetic_pose(CORE_GESTURE_IDS[0])
    t0 = 100.0
    recognizer.recent_preds.clear()
    recognizer.process_landmarks(sample_lms, now=t0)
    emitted = recognizer.process_landmarks(sample_lms, now=t0 + recognizer.hold_duration_sec + 0.1)["emitted"]
    print("\nHold-timer emitted payload sample:")
    print(json.dumps(emitted, indent=2))
    return 0 if all_ok and emitted is not None else 1


def run_webcam(camera_index: int, recognizer: GestureRecognizer) -> None:
    try:
        import cv2
        import mediapipe as mp
    except ImportError as exc:
        print(
            f"[Error] Missing dependency ({exc.name}).\n"
            "Install backend dependencies first:\n"
            "  pip install -r backend/requirements.txt\n"
            "Or run the no-camera verification check:\n"
            "  python backend/gesture_recognizer.py --demo",
            file=sys.stderr,
        )
        sys.exit(1)

    mp_hands = mp.solutions.hands
    mp_drawing = mp.solutions.drawing_utils

    cap = cv2.VideoCapture(camera_index)
    if not cap.isOpened():
        print(f"[Error] Could not open webcam index {camera_index}.", file=sys.stderr)
        sys.exit(1)

    print("=== CareGesture Hand Gesture Recognizer ===")
    print(f"Classifier mode: {recognizer.mode}")
    print(DISCLAIMER)
    print("Press Q to quit.")

    with mp_hands.Hands(
        static_image_mode=False,
        max_num_hands=1,
        min_detection_confidence=0.65,
        min_tracking_confidence=0.6,
    ) as hands:
        while True:
            ok, frame = cap.read()
            if not ok:
                break

            frame = cv2.flip(frame, 1)
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            result = hands.process(rgb)

            landmarks = None
            if result.multi_hand_landmarks:
                hand_lms = result.multi_hand_landmarks[0]
                landmarks = hand_lms.landmark
                mp_drawing.draw_landmarks(frame, hand_lms, mp_hands.HAND_CONNECTIONS)

            status = recognizer.process_landmarks(landmarks)
            req = status["request"]

            if status["emitted"]:
                print(
                    f"[REQUEST] {status['emitted']['request_label']}: "
                    f"{status['emitted']['request_message']} (via {status['emitted']['gesture_name']})"
                )

            h, w, _ = frame.shape
            cv2.rectangle(frame, (0, 0), (w, 100), (6, 46, 34), -1)
            cv2.putText(
                frame,
                f"CareGesture ({recognizer.mode})",
                (14, 28),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.62,
                (167, 243, 208),
                2,
            )

            state = status["state"]
            if state == "confirmed":
                headline = f"SENT: {req['request_label']} — {req['request_message']}"
                color = (110, 231, 183)
            elif state == "holding":
                headline = f"HOLDING: {req['gesture_name']} -> {req['request_label']} ({int(status['hold_progress']*100)}%)"
                color = (125, 224, 255)
            elif state == "cooldown":
                headline = "Pause briefly before next gesture..."
                color = (200, 230, 220)
            elif state == "no_hand":
                headline = "No hand detected — show a gesture"
                color = (210, 225, 220)
            else:
                headline = "Neutral / resting hand"
                color = (220, 238, 230)

            cv2.putText(frame, headline, (14, 62), cv2.FONT_HERSHEY_SIMPLEX, 0.65, color, 2)

            # Hold progress bar
            bar_w = max(120, w - 28)
            cv2.rectangle(frame, (14, 78), (14 + bar_w, 88), (30, 82, 63), -1)
            fill_w = int(bar_w * status["hold_progress"])
            if fill_w > 0:
                cv2.rectangle(frame, (14, 78), (14 + fill_w, 88), (52, 211, 153), -1)

            cv2.putText(
                frame,
                DISCLAIMER,
                (10, h - 12),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.4,
                (210, 235, 225),
                1,
            )

            cv2.imshow("CareGesture — Hand Gesture Recognizer", frame)
            if (cv2.waitKey(1) & 0xFF) in (ord("q"), ord("Q")):
                break

    cap.release()
    cv2.destroyAllWindows()


def main() -> None:
    parser = argparse.ArgumentParser(description="CareGesture OpenCV + MediaPipe hand gesture recognizer.")
    parser.add_argument("--camera", type=int, default=0, help="Webcam index (default: 0)")
    parser.add_argument("--model", type=Path, default=DEFAULT_MODEL_PATH, help="Optional joblib model path")
    parser.add_argument("--confidence", type=float, default=0.65, help="ML confidence threshold (default: 0.65)")
    parser.add_argument("--hold", type=float, default=1.5, help="Hold duration in seconds (default: 1.5)")
    parser.add_argument("--cooldown", type=float, default=4.0, help="Cooldown pause in seconds (default: 4.0)")
    parser.add_argument("--demo", action="store_true", help="Run no-camera synthetic verification test")
    args = parser.parse_args()

    recognizer = GestureRecognizer(
        model_path=args.model,
        confidence_threshold=args.confidence,
        hold_duration_sec=args.hold,
        cooldown_sec=args.cooldown,
    )

    if args.demo:
        sys.exit(run_demo_selftest(recognizer))

    run_webcam(args.camera, recognizer)


if __name__ == "__main__":
    main()
