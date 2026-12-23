# CareGesture — UI Prototype

A calm, accessible, clickable **UI-only prototype** for **CareGesture**, a hand-gesture communication interface for patients who may be weak, tired, or have limited motion, paired with a glanceable caregiver dashboard.

> **Important:** This prototype is for **basic communication only** (water, food, comfort, assistance, discomfort) and is **NOT an emergency or clinical system**. It contains **zero machine learning or backend logic**—all data, camera overlays, and evaluation metrics are mock/sample data.

---

## How to Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

To create a production static build:

```bash
npm run build
npm run preview
```

---

## Design System & Accessibility

See [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) for the complete colour tokens, typography scale, 8px spacing grid, and component inventory.

Key accessibility highlights:
- **WCAG AA+ contrast** in both **Light** and **Dark** themes
- **Minimum 18px body text** globally
- **Large touch targets** (≥ 52px controls, ≥ 88px manual request buttons on Patient View)
- **Never colour alone** — every status chip pairs colour with an icon and clear text
- **Visible keyboard focus** (`:focus-visible` ring) and accessible ARIA labels / live regions
- **Reduced motion support** (`@media (prefers-reduced-motion: reduce)` disables pulse & float animations)
- **Responsive** at mobile (`360px` bottom tab bar), tablet (`768px`), and desktop (`1280px+` left sidebar)

---

## Screens Included

1. **Patient View** (`src/screens/PatientView.jsx`) — Live camera preview placeholder with 21-point hand-landmark SVG overlay, 3-state confidence-free banner (*No hand detected*, *Hold steady...* with circular progress ring, *Request sent* with check animation), 6 gesture guide cards, 5 very large manual request buttons, and disclaimer footer. Includes collapsible simulation controls to test gesture holds, camera/model errors, and skeleton loading.
2. **Caregiver Dashboard** (`src/screens/CaregiverDashboard.jsx`) — Glanceable summary counters (*Pending*, *Acknowledged today*, *Overdue*), speech/sound & mute toggles (Web Speech API), escalation ladder cards (Normal → Reminder highlight → Overdue gentle pulse), one-click **Undo** toast after acknowledging, empty state, and a **Simulate escalating request** demo button.
3. **Request History** (`src/screens/RequestHistory.jsx`) — Search, filters (status, request type, date range), sortable columns, client-side CSV export button, and stacked mobile cards.
4. **Gesture Studio** (`src/screens/GestureStudio.jsx`) — Drag-and-drop AND dropdown remapping for all 6 gestures, editable request text, 4 plain-language sliders (*How sure the system must be*, *How long to hold a gesture*, *Pause before repeating the same request*, *Reminder time for unacknowledged requests*), Save & Reset to defaults with confirmation toasts.
5. **Calibration Wizard** (`src/screens/CalibrationWizard.jsx`) — 4-step stepper: *Welcome & consent*, *Camera & lighting check*, *Record each gesture (10s countdown ring)*, and *Review & finish* with skip options and encouraging copy.
6. **Model Evaluation Results** (`src/screens/ModelResults.jsx`) — KPI cards (Accuracy, Precision, Recall, F1), missed-request & false-alert tiles, 6×6 confusion matrix heatmap, and KNN / SVM / Random Forest comparison chart. **Every value is clearly labelled `sample data`.**

---

## What Is Mock Data vs. Where to Connect a Backend

All backend integration points are marked in source comments with **`BACKEND_HOOK`**:

| Area | Mock in Prototype | Where to Plug in Streamlit / Python |
| --- | --- | --- |
| Live camera & hand landmarks | SVG placeholder (`src/components/GestureIcons.jsx`) | WebRTC / webcam `<video>` + MediaPipe Hands canvas overlay |
| Gesture classification state | Simulated hold timer (`src/screens/PatientView.jsx`) | Stabilized Python classifier output (keep patient UI confidence-free) |
| Live request queue & acknowledge | React state (`src/App.jsx`, `INITIAL_QUEUE`) | `GET /api/requests` (or WebSocket) and `POST /api/requests/{id}/acknowledge` |
| History & CSV export | `INITIAL_HISTORY` + client Blob CSV (`src/screens/RequestHistory.jsx`) | Paginated `GET /api/history` and server-side CSV export |
| Gesture settings | `localStorage` (`src/screens/GestureStudio.jsx`) | `PUT /api/settings/gestures` |
| Calibration samples | 10s visual countdown (`src/screens/CalibrationWizard.jsx`) | `POST /api/calibration/{patientId}/samples` |
| Evaluation metrics | `SAMPLE_MODEL_RESULTS` (`src/data/mockData.js`) | Load exported `metrics.json` from scikit-learn evaluation script |

Every number shown on the **Results** page is strictly illustrative **sample data**.
