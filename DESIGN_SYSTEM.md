# CareGesture — Design System Summary

> **Scope:** UI-only clickable prototype for basic patient-to-caregiver hand-gesture communication. Not an emergency or clinical system.

## 1. Colour Tokens (WCAG AA+ in Light & Dark Themes)

| Token | Role | Light Mode | Dark Mode | Contrast / Notes |
| --- | --- | --- | --- | --- |
| `--bg-page` | Pale tinted page background | `#F2F7F8` | `#0D161A` | Soft calm blue-grey canvas |
| `--bg-surface` | Cards, sidebar, modals | `#FFFFFF` | `#152228` | Rounded `12px–16px`, gentle shadow |
| `--bg-subtle` | Inputs, secondary panels | `#E8F0F2` | `#1D2F37` | Low-contrast grouping surface |
| `--border-default` | Dividers & card outlines | `#CBDADF` | `#2B414B` | Clean visual separation |
| `--text-primary` | Headings & primary body | `#102A33` | `#EDF5F7` | > 13:1 on surface |
| `--text-secondary` | Helper text & timestamps | `#3E5C66` | `#A9C2CA` | ≥ 6.4:1 on surface |
| `--brand-primary` | Medical teal (primary CTA) | `#0D6E7A` | `#3EB8C5` | White text on `#0D6E7A` ≈ 5.9:1; dark `#082026` on `#3EB8C5` ≈ 8.2:1 |
| `--brand-primary-hover` | Hover / active teal | `#095760` | `#5BC7D2` | Smooth interactive affordance |
| `--brand-secondary` | Soft medical blue accent | `#1E6091` | `#63B3ED` | Source badges & charts |
| `--brand-tint` | Subtle active background | `#E1F2F4` | `#16363D` | Selected nav items & highlights |
| `--status-pending` | Pending (Amber + Clock icon) | `#9A5B00` text / `#FEF3D6` bg / `#D9820B` border | `#F6C15A` text / `#33250C` bg / `#D99A26` border | Never colour alone |
| `--status-ack` | Acknowledged (Green + Check icon) | `#176B3E` text / `#E3F6EB` bg / `#26995B` border | `#6AD89A` text / `#112D1E` bg / `#34B06C` border | Calm confirmation |
| `--status-overdue` | Overdue / Escalated (Red + Alert icon) | `#A12626` text / `#FDECEC` bg / `#D13B3B` border | `#F28B82` text / `#341616` bg / `#E05A5A` border | Gentle pulse respecting reduced motion |
| `--status-neutral` | Neutral / Idle (Grey + Hand icon) | `#4A5D64` text / `#EEF2F3` bg / `#9EB0B6` border | `#B0C0C6` text / `#223036` bg / `#586D75` border | Calm resting state |

## 2. Typography

- **Font Family:** `'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`
- **Minimum Body Size:** `18px` (`1.125rem`) globally to serve tired patients and glanceable caregiver screens.
- **Scale:**
  - Display / Status Banner: `2rem–2.5rem` (`32px–40px`), weight `700`, tight tracking
  - Page Title (H1): `1.75rem` (`28px`), weight `700`
  - Section Title (H2): `1.375rem` (`22px`), weight `600`
  - Card Title (H3): `1.125rem` (`18px`), weight `600`
  - Body: `1.125rem` (`18px`), weight `400`, line-height `1.55`
  - Metadata / Chips / Labels: `0.9375rem–1rem` (`15px–16px`), weight `500–600` (never illegible micro-text)

## 3. Spacing, Grid & Radii (8px Base Grid)

- **Spacing Steps:** `8px` (`2`), `16px` (`4`), `24px` (`6`), `32px` (`8`), `40px` (`10`), `48px` (`12`)
- **Corner Radii:** Cards `16px`, buttons/inputs `12px`, chips/badges `9999px` (pill)
- **Shadows:** Gentle elevation (`0 2px 10px rgba(16, 42, 51, 0.06)` light, `0 2px 14px rgba(0, 0, 0, 0.3)` dark)
- **Touch Targets:** Minimum `48px` everywhere; `≥ 56px–76px` for patient manual request buttons and primary CTAs.
- **Focus & Motion:** `3px` high-contrast focus ring with `2px` offset (`:focus-visible`). All pulses and ring transitions respect `@media (prefers-reduced-motion: reduce)`.

## 4. Component Inventory

- **Navigation Shell:** Desktop left sidebar (`260px`) + mobile bottom tab bar + top header with Role Switch (`Patient / Caregiver`), Light/Dark theme toggle, and Demo State helper.
- **Gesture Icons (Custom 2px-stroke SVGs):** Assistance (open palm), Water (thumb & little finger), Food (bunched fingertips), Comfort (thumbs-up), Discomfort (closed fist), Neutral (relaxed hand).
- **Hand Landmark Overlay:** Clean SVG 21-point hand skeleton placeholder overlaid on camera feed.
- **Circular Progress Ring:** Accessible SVG progress indicator used for both Patient hold-steady feedback and Calibration 10-second countdown.
- **StatusChip & SourceBadge:** Icon + text pill components (never colour alone).
- **Request Card (Escalation Ladder):** Standard → Reminder Highlight → Overdue Gentle Pulse.
- **Feedback Elements:** Toasts (with one-click Undo action), accessible Modal dialog, Skeleton loading cards, Empty state block, Error banners (`Camera not found`, `Model not loaded`, `No hand in frame`).
- **Data Visualization:** Pure CSS/SVG responsive Confusion Matrix heatmap and KNN/SVM/Random Forest grouped bar chart (all values explicitly labelled `sample data`).

## 5. Screen List

1. **Patient View** — Live camera preview + landmark overlay, 3-state confidence-free status banner, 6 gesture guide cards, 5 large manual request buttons (`≥ 68px`), disclaimer footer.
2. **Caregiver Dashboard** — Counter header (Pending, Acknowledged today, Overdue), escalation ladder queue, sound/speech & mute toggles, Undo toast, empty state.
3. **Request History** — Filterable (status, type, date range), searchable, sortable table; CSV export UI; mobile stacked cards.
4. **Gesture Studio** — 6 gestures with drag-and-drop & dropdown remapping, editable request labels, 4 plain-language sliders, Save/Reset with confirmation toast.
5. **Calibration Wizard** — 4-step stepper (Welcome & consent, Camera & lighting check, 10s gesture recording with countdown ring, Review & finish).
6. **Evaluation / Model Results** — Accuracy/Precision/Recall/F1 cards, confusion matrix heatmap, model comparison chart (KNN, SVM, Random Forest), missed-request & false-alert tiles (all labelled `sample data`).
