"""
CareGesture — Core Gesture-to-Request Mapping
--------------------------------------------------------------------------
Maps the five required comfortable hand gestures (plus an idle/neutral
resting pose to prevent accidental triggers) to basic patient requests.

IMPORTANT:
This is an internship prototype for basic communication ONLY.
It must NOT be used for emergency alerts or clinical decisions.
"""

from dataclasses import dataclass
from typing import Dict, List


@dataclass(frozen=True)
class GestureDefinition:
    gesture_id: str
    gesture_name: str
    request_label: str
    request_message: str
    how_to_perform: str
    sample_key: str  # Keyboard shortcut used in collect_samples.py


# Five core gestures required by the CareGesture Backend Task Brief
# plus a Neutral/Idle resting state to suppress unintended triggers.
GESTURE_DEFINITIONS: List[GestureDefinition] = [
    GestureDefinition(
        gesture_id="open_palm",
        gesture_name="Open palm",
        request_label="Assistance",
        request_message="Patient needs help",
        how_to_perform="Show a flat, relaxed open hand facing the camera.",
        sample_key="1",
    ),
    GestureDefinition(
        gesture_id="thumb_pinky",
        gesture_name="Thumb & little finger",
        request_label="Water",
        request_message="Patient requests water",
        how_to_perform="Extend thumb and little finger gently (cup/shaka shape).",
        sample_key="2",
    ),
    GestureDefinition(
        gesture_id="bunched_tips",
        gesture_name="Bunched fingertips",
        request_label="Food",
        request_message="Patient requests food",
        how_to_perform="Bring all fingertips gently together near the thumb.",
        sample_key="3",
    ),
    GestureDefinition(
        gesture_id="thumbs_up",
        gesture_name="Thumbs-up",
        request_label="Comfort",
        request_message="Patient needs to be made comfortable",
        how_to_perform="Curl the four fingers softly and raise the thumb upward.",
        sample_key="4",
    ),
    GestureDefinition(
        gesture_id="closed_fist",
        gesture_name="Closed fist",
        request_label="Discomfort",
        request_message="Patient indicates discomfort",
        how_to_perform="Close fingers softly into a loose fist (thumb not raised).",
        sample_key="5",
    ),
    GestureDefinition(
        gesture_id="relaxed_hand",
        gesture_name="Relaxed hand (Idle / Neutral)",
        request_label="Neutral",
        request_message="No active request",
        how_to_perform="Resting hand pose — ignored by the request output.",
        sample_key="0",
    ),
]

GESTURE_BY_ID: Dict[str, GestureDefinition] = {
    g.gesture_id: g for g in GESTURE_DEFINITIONS
}

GESTURE_BY_KEY: Dict[str, GestureDefinition] = {
    g.sample_key: g for g in GESTURE_DEFINITIONS
}

CORE_GESTURE_IDS: List[str] = [
    g.gesture_id for g in GESTURE_DEFINITIONS if g.gesture_id != "relaxed_hand"
]

DISCLAIMER = (
    "Internship prototype for basic communication only. "
    "Not for emergency alerts or clinical decisions."
)


def map_gesture_to_request(gesture_id: str) -> Dict[str, str]:
    """Return a clean request payload dict for a recognized gesture ID."""
    defn = GESTURE_BY_ID.get(gesture_id, GESTURE_BY_ID["relaxed_hand"])
    return {
        "gesture_id": defn.gesture_id,
        "gesture_name": defn.gesture_name,
        "request_label": defn.request_label,
        "request_message": defn.request_message,
        "is_actionable": defn.gesture_id != "relaxed_hand",
    }
