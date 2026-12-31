"""
CareGesture — Consented Demo Sample Collector (OpenCV + MediaPipe)
--------------------------------------------------------------------------
Captures 21 MediaPipe hand landmarks from a webcam and appends normalized
63-feature rows to `backend/data/gesture_samples.csv` for ML training.

Use ONLY consented demo samples from participants.

Controls:
  1 -> Open palm (Assistance)
  2 -> Thumb & little finger (Water)
  3 -> Bunched fingertips (Food)
  4 -> Thumbs-up (Comfort)
  5 -> Closed fist (Discomfort)
  0 -> Relaxed hand (Neutral / Idle)
  SPACE -> Capture current frame sample
  R -> Toggle continuous burst recording
  Q -> Quit and save
"""

import argparse
import csv
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict

from features import FEATURE_COLUMNS, normalize_landmarks
from gesture_mapping import DISCLAIMER, GESTURE_BY_KEY, GESTURE_DEFINITIONS

DATA_DIR = Path(__file__).parent / "data"
DEFAULT_CSV = DATA_DIR / "gesture_samples.csv"
CSV_HEADER = ["timestamp", "label", "participant_id"] + FEATURE_COLUMNS


def _require_deps():
    try:
        import cv2
        import mediapipe as mp
        return cv2, mp
    except ImportError as exc:
        print(
            f"[Error] Missing dependency ({exc.name}).\n"
            "Install backend dependencies first:\n"
            "  pip install -r backend/requirements.txt",
            file=sys.stderr,
        )
        sys.exit(1)


def _count_existing_samples(csv_path: Path) -> Dict[str, int]:
    counts: Dict[str, int] = {g.gesture_id: 0 for g in GESTURE_DEFINITIONS}
    if not csv_path.exists():
        return counts
    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            label = row.get("label", "")
            if label in counts:
                counts[label] += 1
    return counts


def _ensure_csv_header(csv_path: Path) -> None:
    csv_path.parent.mkdir(parents=True, exist_ok=True)
    if not csv_path.exists() or csv_path.stat().st_size == 0:
        with csv_path.open("w", encoding="utf-8", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(CSV_HEADER)


def run_collector(camera_index: int, csv_path: Path, participant_id: str) -> None:
    cv2, mp = _require_deps()
    _ensure_csv_header(csv_path)
    counts = _count_existing_samples(csv_path)

    mp_hands = mp.solutions.hands
    mp_drawing = mp.solutions.drawing_utils

    active_gesture = GESTURE_DEFINITIONS[0]
    recording_burst = False
    frame_counter = 0

    cap = cv2.VideoCapture(camera_index)
    if not cap.isOpened():
        print(f"[Error] Could not open webcam index {camera_index}.", file=sys.stderr)
        sys.exit(1)

    print("=== CareGesture Sample Collector ===")
    print(DISCLAIMER)
    print(f"Saving consented samples to: {csv_path}")
    print("Keys: 1-5 select gesture | 0 neutral | SPACE capture | R burst | Q quit")

    with (
        mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=1,
            min_detection_confidence=0.65,
            min_tracking_confidence=0.6,
        ) as hands,
        csv_path.open("a", encoding="utf-8", newline="") as csv_file,
    ):
        writer = csv.writer(csv_file)

        while True:
            ok, frame = cap.read()
            if not ok:
                break

            frame = cv2.flip(frame, 1)
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            result = hands.process(rgb)
            frame_counter += 1

            landmarks = None
            if result.multi_hand_landmarks:
                hand_lms = result.multi_hand_landmarks[0]
                landmarks = hand_lms.landmark
                mp_drawing.draw_landmarks(
                    frame,
                    hand_lms,
                    mp_hands.HAND_CONNECTIONS,
                )

            key = cv2.waitKey(1) & 0xFF
            if key in (ord("q"), ord("Q")):
                break
            if chr(key) in GESTURE_BY_KEY:
                active_gesture = GESTURE_BY_KEY[chr(key)]
            elif key in (ord("r"), ord("R")):
                recording_burst = not recording_burst

            should_save = False
            if key == ord(" ") and landmarks is not None:
                should_save = True
            elif recording_burst and landmarks is not None and frame_counter % 4 == 0:
                should_save = True

            if should_save and landmarks is not None:
                features = normalize_landmarks(landmarks)
                writer.writerow(
                    [datetime.now(timezone.utc).isoformat(), active_gesture.gesture_id, participant_id]
                    + features
                )
                csv_file.flush()
                counts[active_gesture.gesture_id] = counts.get(active_gesture.gesture_id, 0) + 1

            # Overlay status header
            h, w, _ = frame.shape
            cv2.rectangle(frame, (0, 0), (w, 92), (10, 46, 34), -1)
            cv2.putText(
                frame,
                f"Active [{active_gesture.sample_key}]: {active_gesture.gesture_name} -> {active_gesture.request_label}",
                (14, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.68,
                (236, 253, 245),
                2,
            )
            mode_label = "RECORDING BURST" if recording_burst else "READY (SPACE=capture, R=burst, Q=quit)"
            color = (110, 231, 183) if not recording_burst else (113, 180, 255)
            cv2.putText(
                frame,
                f"{mode_label} | Count: {counts.get(active_gesture.gesture_id, 0)}",
                (14, 58),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.52,
                color,
                1,
            )
            cv2.putText(
                frame,
                f"Hand: {'Detected' if landmarks else 'No hand'} | {active_gesture.how_to_perform}",
                (14, 80),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.45,
                (167, 243, 208),
                1,
            )
            cv2.putText(
                frame,
                DISCLAIMER,
                (10, h - 12),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.4,
                (210, 235, 225),
                1,
            )

            cv2.imshow("CareGesture — Sample Collector", frame)

    cap.release()
    cv2.destroyAllWindows()
    print("\nSaved sample counts:")
    for g in GESTURE_DEFINITIONS:
        print(f"  - {g.gesture_id:<14} ({g.request_label:<10}): {counts.get(g.gesture_id, 0)}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Collect consented hand-landmark samples for CareGesture.")
    parser.add_argument("--camera", type=int, default=0, help="Webcam index (default: 0)")
    parser.add_argument("--output", type=Path, default=DEFAULT_CSV, help="Output CSV path")
    parser.add_argument(
        "--participant",
        type=str,
        default="demo_01",
        help="Anonymous consented participant ID (default: demo_01)",
    )
    args = parser.parse_args()
    run_collector(args.camera, args.output, args.participant)


if __name__ == "__main__":
    main()
