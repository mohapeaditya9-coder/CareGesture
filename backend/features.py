"""
CareGesture — Hand Landmark Feature Extraction & Initial Rule-Based Classifier
--------------------------------------------------------------------------
Converts MediaPipe's 21 3D hand landmarks into:
  1. A normalized 63-float ML feature vector (wrist-centered & palm-scaled)
     suitable for KNN, SVM, and Random Forest classification.
  2. An initial rotation-tolerant rule-based gesture classifier so the demo
     works immediately before custom training samples are collected.

Expected landmark format:
  Sequence of 21 objects with `.x`, `.y`, `.z` attributes (MediaPipe format)
  OR dicts `{"x": float, "y": float, "z": float}` OR `(x, y, z)` tuples.
"""

import math
from typing import Any, List, Sequence, Tuple

NUM_LANDMARKS = 21
NUM_FEATURES = NUM_LANDMARKS * 3  # 63 normalized coordinates

# Column names used by collect_samples.py and train_model.py
FEATURE_COLUMNS: List[str] = [
    f"lm{i}_{axis}" for i in range(NUM_LANDMARKS) for axis in ("x", "y", "z")
]


def _to_xyz(point: Any) -> Tuple[float, float, float]:
    if hasattr(point, "x") and hasattr(point, "y"):
        return (float(point.x), float(point.y), float(getattr(point, "z", 0.0)))
    if isinstance(point, dict):
        return (float(point["x"]), float(point["y"]), float(point.get("z", 0.0)))
    x, y = float(point[0]), float(point[1])
    z = float(point[2]) if len(point) > 2 else 0.0
    return (x, y, z)


def _dist2d(a: Tuple[float, float, float], b: Tuple[float, float, float]) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def normalize_landmarks(landmarks: Sequence[Any]) -> List[float]:
    """
    Convert 21 MediaPipe hand landmarks into a translation- and scale-invariant
    63-dimensional feature vector:
      - Origin shifted to wrist (landmark 0)
      - Scaled by palm size (distance from wrist 0 to middle MCP 9)
    """
    if len(landmarks) < NUM_LANDMARKS:
        raise ValueError(f"Expected {NUM_LANDMARKS} hand landmarks, got {len(landmarks)}")

    pts = [_to_xyz(p) for p in landmarks[:NUM_LANDMARKS]]
    wrist = pts[0]
    middle_mcp = pts[9]
    palm_size = max(1e-6, math.sqrt(
        (middle_mcp[0] - wrist[0]) ** 2
        + (middle_mcp[1] - wrist[1]) ** 2
        + (middle_mcp[2] - wrist[2]) ** 2
    ))

    features: List[float] = []
    for x, y, z in pts:
        features.extend([
            round((x - wrist[0]) / palm_size, 6),
            round((y - wrist[1]) / palm_size, 6),
            round((z - wrist[2]) / palm_size, 6),
        ])
    return features


def _is_finger_extended(pts: List[Tuple[float, float, float]], tip: int, pip: int, mcp: int) -> bool:
    wrist = pts[0]
    tip_d = _dist2d(pts[tip], wrist)
    pip_d = _dist2d(pts[pip], wrist)
    mcp_d = _dist2d(pts[mcp], wrist)
    return tip_d > pip_d * 1.09 and tip_d > mcp_d * 1.22


def _is_finger_curled(pts: List[Tuple[float, float, float]], tip: int, pip: int) -> bool:
    wrist = pts[0]
    return _dist2d(pts[tip], wrist) < _dist2d(pts[pip], wrist) * 1.08


def classify_landmarks_rule_based(landmarks: Sequence[Any]) -> str:
    """
    Initial geometric gesture recognizer matching CareGesture's 5 core poses:
      - open_palm    -> Assistance
      - thumb_pinky  -> Water
      - bunched_tips -> Food
      - thumbs_up    -> Comfort
      - closed_fist  -> Discomfort
      - relaxed_hand -> Neutral / idle (no request)
    """
    if not landmarks or len(landmarks) < NUM_LANDMARKS:
        return "relaxed_hand"

    pts = [_to_xyz(p) for p in landmarks[:NUM_LANDMARKS]]
    wrist = pts[0]
    thumb_cmc, thumb_mcp, thumb_ip, thumb_tip = pts[1], pts[2], pts[3], pts[4]
    index_mcp, index_tip = pts[5], pts[8]
    middle_mcp, middle_tip = pts[9], pts[12]
    ring_tip = pts[16]
    pinky_mcp, pinky_tip = pts[17], pts[20]

    palm_size = max(0.08, _dist2d(wrist, middle_mcp))

    index_ext = _is_finger_extended(pts, 8, 6, 5)
    middle_ext = _is_finger_extended(pts, 12, 10, 9)
    ring_ext = _is_finger_extended(pts, 16, 14, 13)
    pinky_ext = _is_finger_extended(pts, 20, 18, 17)

    index_curled = _is_finger_curled(pts, 8, 6)
    middle_curled = _is_finger_curled(pts, 12, 10)
    ring_curled = _is_finger_curled(pts, 16, 14)
    pinky_curled = _is_finger_curled(pts, 20, 18)

    palm_center = (
        (index_mcp[0] + pinky_mcp[0]) / 2.0,
        (index_mcp[1] + pinky_mcp[1]) / 2.0,
        0.0,
    )
    thumb_dist = _dist2d(thumb_tip, index_mcp) / palm_size
    thumb_extended = (
        _dist2d(thumb_tip, palm_center) > _dist2d(thumb_mcp, palm_center) * 1.15
        and thumb_dist > 0.48
    )

    # 1. Bunched fingertips (Food): fingertips pinched close to thumb tip
    avg_tip_to_thumb = (
        _dist2d(index_tip, thumb_tip)
        + _dist2d(middle_tip, thumb_tip)
        + _dist2d(ring_tip, thumb_tip)
        + _dist2d(pinky_tip, thumb_tip)
    ) / (4.0 * palm_size)
    cluster_spread = (
        _dist2d(index_tip, middle_tip)
        + _dist2d(middle_tip, ring_tip)
        + _dist2d(ring_tip, pinky_tip)
    ) / (3.0 * palm_size)
    if avg_tip_to_thumb < 0.56 and cluster_spread < 0.36 and _dist2d(thumb_tip, wrist) > palm_size * 0.8:
        return "bunched_tips"

    # 2. Thumb & little finger (Water)
    if thumb_extended and pinky_ext and not index_ext and not middle_ext and not ring_ext:
        return "thumb_pinky"

    # 3. Thumbs-up (Comfort): thumb pointing up while 4 fingers are curled
    thumb_pointing_up = (
        thumb_tip[1] < thumb_ip[1]
        and thumb_ip[1] < thumb_mcp[1]
        and thumb_tip[1] < index_mcp[1] - palm_size * 0.12
        and thumb_tip[1] < thumb_cmc[1] - palm_size * 0.30
    )
    if thumb_pointing_up and index_curled and middle_curled and ring_curled and pinky_curled:
        return "thumbs_up"

    # 4. Open palm (Assistance): all 4 fingers extended clearly
    if index_ext and middle_ext and ring_ext and pinky_ext:
        return "open_palm"

    # 5. Closed fist (Discomfort): all 4 fingers curled, thumb NOT raised
    if index_curled and middle_curled and ring_curled and pinky_curled and not thumb_pointing_up:
        return "closed_fist"

    # 6. Default calm resting state
    return "relaxed_hand"
