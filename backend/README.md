# CareGesture — Backend Hand Gesture Recognition Module

Initial Python backend module built strictly following the **CareGesture Backend Development – Hand Gesture Recognition** task brief (Team DevNest AI/ML Internship Project).

> **Important:** This is an internship prototype for **basic communication only**. It **must not** be used for emergency alerts or clinical decisions.

---

## Tools & Approach

- **OpenCV (`opencv-python`)** — Captures live webcam frames, mirrors input, overlays hand landmarks, hold progress bar, and mapped patient requests.
- **MediaPipe (`mediapipe`)** — Extracts 21 3D hand landmarks per frame.
- **Feature Engineering (`features.py`)** — Converts the 21 landmarks into a **63-dimensional wrist-centered, palm-scale-invariant vector** so recognition stays consistent across hand positions and camera distances.
- **ML Classification Workflow (`train_model.py`, `scikit-learn`, `joblib`, `numpy`)** — Trains and compares **KNN**, **SVM (RBF)**, and **Random Forest** pipelines on consented demo samples, exports the best model to `backend/models/gesture_classifier.joblib`, and saves evaluation metrics to `backend/models/metrics.json`.
- **Stability & Safety (`gesture_recognizer.py`)** — Uses sliding-window majority voting, a hold-steady timer (`1.5s`), a cooldown pause (`4.0s`), and a resting/neutral pose so tired or shaky hands do not trigger accidental requests. If no trained model exists yet, it falls back cleanly to the initial geometric rule-based classifier.

---

## Implemented Gestures & Request Mapping

Defined in [`gesture_mapping.py`](./gesture_mapping.py):

| Key | Hand Gesture | Gesture ID | Mapped Request | Message |
| :---: | --- | --- | --- | --- |
| `1` | Open palm | `open_palm` | **Assistance** | Patient needs help |
| `2` | Thumb & little finger | `thumb_pinky` | **Water** | Patient requests water |
| `3` | Bunched fingertips | `bunched_tips` | **Food** | Patient requests food |
| `4` | Thumbs-up | `thumbs_up` | **Comfort** | Patient needs to be made comfortable |
| `5` | Closed fist | `closed_fist` | **Discomfort** | Patient indicates discomfort |
| `0` | Relaxed hand | `relaxed_hand` | *Neutral (Idle)* | No active request (suppresses false triggers) |

---

## Files

| File | Purpose |
| --- | --- |
| `requirements.txt` | Python dependencies (`opencv-python`, `mediapipe`, `numpy`, `scikit-learn`, `joblib`) |
| `gesture_mapping.py` | Gesture-to-request definitions, keyboard keys, and safety disclaimer |
| `features.py` | 63-feature landmark normalizer + initial rule-based gesture classifier |
| `collect_samples.py` | Webcam tool to record **consented demo samples** to `data/gesture_samples.csv` |
| `train_model.py` | Trains & compares KNN / SVM / Random Forest and saves best `.joblib` + `metrics.json` |
| `gesture_recognizer.py` | **Main demo module** (webcam live detection + `--demo` no-camera self-test) |

---

## How to Run

### 1. Set up Python environment

```bash
python3 -m venv backend/.venv
source backend/.venv/bin/activate   # Windows: backend\.venv\Scripts\activate
pip install -r backend/requirements.txt
```

### 2. Run the quick self-test (no webcam needed)

```bash
python backend/gesture_recognizer.py --demo
```

### 3. Run the live webcam demonstration

```bash
python backend/gesture_recognizer.py
```

Uses `backend/models/gesture_classifier.joblib` automatically when trained; otherwise uses the initial rule-based landmark classifier. Press `Q` to quit.

### 4. Collect consented samples & train the ML model

```bash
python backend/collect_samples.py --participant demo_01
python backend/train_model.py
```

---

## Review Checklist: Completed vs. Pending

### Completed (Current Milestone)
- Live webcam capture + 21-point MediaPipe hand landmark extraction
- 63-D wrist/palm normalized landmark feature pipeline
- Initial rule-based recognition for all **5 required gestures** + neutral resting state
- Consented sample collector CSV workflow (`collect_samples.py`)
- ML training & comparison workflow (KNN, SVM, Random Forest) (`train_model.py`)
- Runnable demo with smoothing, hold timer, cooldown, and on-screen display (`gesture_recognizer.py`)

### Pending (Future Reviews)
- Recording a larger consented multi-participant dataset across lighting conditions and hand angles
- Finalizing trained model evaluation (confusion matrix, precision/recall/F1 on held-out participants)
- Connecting the Python gesture recognizer output to the React caregiver dashboard via API/WebSocket
- Per-patient calibration storage
