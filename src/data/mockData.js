/**
 * CareGesture Mock Data & Configuration
 * --------------------------------------------------------------------------
 * BACKEND_HOOK: Replace these mock datasets and default configs with API
 * calls to your Streamlit / Python backend (e.g. FastAPI or WebSocket feed).
 *
 * All metrics inside SAMPLE_MODEL_RESULTS are strictly illustrative
 * "sample data" for the UI demo — do NOT present them as real results.
 */

export const REQUEST_TYPES = [
  {
    id: 'assistance',
    label: 'Assistance',
    defaultText: 'Patient needs assistance',
    shortDesc: 'General help or repositioning',
  },
  {
    id: 'water',
    label: 'Water',
    defaultText: 'Patient needs water',
    shortDesc: 'Would like a drink or ice chips',
  },
  {
    id: 'food',
    label: 'Food',
    defaultText: 'Patient would like food',
    shortDesc: 'Meal, snack, or feeding help',
  },
  {
    id: 'comfort',
    label: 'Comfort',
    defaultText: 'Patient feels comfortable',
    shortDesc: 'Everything is fine, thank you',
  },
  {
    id: 'discomfort',
    label: 'Discomfort',
    defaultText: 'Patient reports discomfort',
    shortDesc: 'Pain, cold, or needs adjustment',
  },
  {
    id: 'emergency',
    label: 'Emergency',
    defaultText: 'URGENT: Patient needs immediate attention (prototype alert)',
    shortDesc: 'Immediate urgent caregiver alert (demo only)',
  },
  {
    id: 'neutral',
    label: 'Idle / Neutral',
    defaultText: 'No active request',
    shortDesc: 'Resting hand — ignored by queue',
  },
]

export const DEFAULT_GESTURES = [
  {
    id: 'open_palm',
    name: 'Open palm',
    hint: 'Show your flat hand facing the camera',
    mappedRequestId: 'assistance',
    requestText: 'Patient needs assistance',
    iconKey: 'assistance',
    activeForManual: true,
  },
  {
    id: 'thumb_pinky',
    name: 'Thumb & little finger',
    hint: 'Extend thumb and pinky like a cup',
    mappedRequestId: 'water',
    requestText: 'Patient needs water',
    iconKey: 'water',
    activeForManual: true,
  },
  {
    id: 'bunched_tips',
    name: 'Bunched fingertips',
    hint: 'Bring all fingertips gently together',
    mappedRequestId: 'food',
    requestText: 'Patient would like food',
    iconKey: 'food',
    activeForManual: true,
  },
  {
    id: 'thumbs_up',
    name: 'Thumbs-up',
    hint: 'Raise your thumb slowly upward',
    mappedRequestId: 'comfort',
    requestText: 'Patient feels comfortable',
    iconKey: 'comfort',
    activeForManual: true,
  },
  {
    id: 'closed_fist',
    name: 'Closed fist',
    hint: 'Close fingers softly into a fist',
    mappedRequestId: 'discomfort',
    requestText: 'Patient reports discomfort',
    iconKey: 'discomfort',
    activeForManual: true,
  },
  {
    id: 'two_fingers',
    name: 'Two fingers (V-sign)',
    hint: 'Raise index and middle fingers to send an urgent alert',
    mappedRequestId: 'emergency',
    requestText: 'URGENT: Patient needs immediate attention (prototype alert)',
    iconKey: 'emergency',
    activeForManual: true,
  },
  {
    id: 'relaxed_hand',
    name: 'Relaxed hand',
    hint: 'Resting pose — sends no request',
    mappedRequestId: 'neutral',
    requestText: 'No active request',
    iconKey: 'neutral',
    activeForManual: false,
  },
]

export const DEFAULT_SETTINGS = {
  // Confidence threshold (0.50 - 0.95)
  confidenceThreshold: 75,
  // Stability hold time in seconds (0.8 - 3.5)
  holdDurationSec: 1.8,
  // Cooldown pause before repeating the same request (seconds)
  cooldownSec: 8,
  // Reminder time for unacknowledged requests (minutes)
  escalationMinutes: 3,
}

const now = Date.now()
const minsAgo = (m) => new Date(now - m * 60 * 1000).toISOString()
const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000).toISOString()
const daysAgo = (d, h = 10) => {
  const dt = new Date(now - d * 24 * 60 * 60 * 1000)
  dt.setHours(h, 15, 0, 0)
  return dt.toISOString()
}

/**
 * BACKEND_HOOK: Replace with live GET /api/requests?status=pending
 * or WebSocket stream from your Python/Streamlit backend.
 */
export const INITIAL_QUEUE = [
  {
    id: 'req-104',
    requestType: 'discomfort',
    text: 'Patient reports discomfort',
    gestureId: 'closed_fist',
    source: 'Gesture',
    createdAt: minsAgo(4.5),
    status: 'pending',
    escalationLevel: 2, // 0 = normal, 1 = reminder highlight, 2 = overdue pulse
    room: 'Room 204',
  },
  {
    id: 'req-103',
    requestType: 'water',
    text: 'Patient needs water',
    gestureId: 'thumb_pinky',
    source: 'Gesture',
    createdAt: minsAgo(2.2),
    status: 'pending',
    escalationLevel: 1,
    room: 'Room 204',
  },
  {
    id: 'req-102',
    requestType: 'assistance',
    text: 'Patient needs assistance',
    gestureId: 'open_palm',
    source: 'Manual',
    createdAt: minsAgo(0.6),
    status: 'pending',
    escalationLevel: 0,
    room: 'Room 204',
  },
]

/**
 * BACKEND_HOOK: Replace with GET /api/history from backend database.
 */
export const INITIAL_HISTORY = [
  {
    id: 'hist-01',
    requestType: 'water',
    text: 'Patient needs water',
    source: 'Gesture',
    createdAt: minsAgo(42),
    acknowledgedAt: minsAgo(40.5),
    responseTimeSec: 90,
    status: 'acknowledged',
    room: 'Room 204',
  },
  {
    id: 'hist-02',
    requestType: 'food',
    text: 'Patient would like food',
    source: 'Manual',
    createdAt: hoursAgo(2),
    acknowledgedAt: new Date(now - 2 * 60 * 60 * 1000 + 165 * 1000).toISOString(),
    responseTimeSec: 165,
    status: 'acknowledged',
    room: 'Room 204',
  },
  {
    id: 'hist-03',
    requestType: 'comfort',
    text: 'Patient feels comfortable',
    source: 'Gesture',
    createdAt: hoursAgo(3.5),
    acknowledgedAt: new Date(now - 3.5 * 60 * 60 * 1000 + 48 * 1000).toISOString(),
    responseTimeSec: 48,
    status: 'acknowledged',
    room: 'Room 204',
  },
  {
    id: 'hist-04',
    requestType: 'assistance',
    text: 'Patient needs assistance',
    source: 'Gesture',
    createdAt: hoursAgo(5),
    acknowledgedAt: new Date(now - 5 * 60 * 60 * 1000 + 290 * 1000).toISOString(),
    responseTimeSec: 290,
    status: 'overdue',
    room: 'Room 204',
  },
  {
    id: 'hist-05',
    requestType: 'discomfort',
    text: 'Patient reports discomfort',
    source: 'Manual',
    createdAt: daysAgo(1, 14),
    acknowledgedAt: new Date(new Date(daysAgo(1, 14)).getTime() + 112 * 1000).toISOString(),
    responseTimeSec: 112,
    status: 'acknowledged',
    room: 'Room 204',
  },
  {
    id: 'hist-06',
    requestType: 'water',
    text: 'Patient needs water',
    source: 'Gesture',
    createdAt: daysAgo(2, 9),
    acknowledgedAt: new Date(new Date(daysAgo(2, 9)).getTime() + 74 * 1000).toISOString(),
    responseTimeSec: 74,
    status: 'acknowledged',
    room: 'Room 204',
  },
  {
    id: 'hist-07',
    requestType: 'food',
    text: 'Patient would like food',
    source: 'Gesture',
    createdAt: daysAgo(4, 12),
    acknowledgedAt: new Date(new Date(daysAgo(4, 12)).getTime() + 215 * 1000).toISOString(),
    responseTimeSec: 215,
    status: 'acknowledged',
    room: 'Room 204',
  },
  {
    id: 'hist-08',
    requestType: 'assistance',
    text: 'Patient needs assistance',
    source: 'Manual',
    createdAt: daysAgo(6, 18),
    acknowledgedAt: new Date(new Date(daysAgo(6, 18)).getTime() + 340 * 1000).toISOString(),
    responseTimeSec: 340,
    status: 'overdue',
    room: 'Room 204',
  },
]

/**
 * BACKEND_HOOK: Replace with real offline evaluation metrics exported
 * from your Python training/evaluation script (e.g. metrics.json).
 *
 * IMPORTANT: Every single number below is placeholder SAMPLE DATA.
 */
export const SAMPLE_MODEL_RESULTS = {
  isSampleData: true,
  note: 'All values on this page are illustrative sample data for prototype demonstration only.',
  selectedModel: 'SVM (RBF Kernel)',
  summary: {
    accuracy: 91.4,
    precision: 90.8,
    recall: 91.2,
    f1: 91.0,
    missedRequestRate: 4.8,
    falseAlertRate: 3.1,
  },
  labels: ['Assistance', 'Water', 'Food', 'Comfort', 'Discomfort', 'Emergency', 'Neutral'],
  // Rows = True class, Columns = Predicted class (sample counts, 100 samples each)
  confusionMatrix: [
    [91, 2, 1, 2, 1, 1, 2],
    [1, 90, 4, 1, 1, 0, 3],
    [2, 3, 89, 1, 2, 0, 3],
    [1, 1, 0, 93, 1, 1, 3],
    [2, 1, 2, 1, 90, 2, 2],
    [1, 0, 0, 1, 2, 94, 2],
    [1, 2, 1, 2, 1, 0, 93],
  ],
  modelComparison: [
    {
      name: 'KNN',
      accuracy: 85.2,
      precision: 84.6,
      recall: 85.0,
      f1: 84.8,
    },
    {
      name: 'SVM',
      accuracy: 91.4,
      precision: 90.8,
      recall: 91.2,
      f1: 91.0,
    },
    {
      name: 'Random Forest',
      accuracy: 89.1,
      precision: 88.7,
      recall: 89.0,
      f1: 88.8,
    },
  ],
}

export function formatRelativeTime(isoString) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000))
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin === 1) return '1 min ago'
  if (diffMin < 60) return `${diffMin} min ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr === 1) return '1 hr ago'
  if (diffHr < 24) return `${diffHr} hr ago`
  const diffDay = Math.floor(diffHr / 24)
  return diffDay === 1 ? 'Yesterday' : `${diffDay} days ago`
}

export function formatClockTime(isoString) {
  return new Date(isoString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDateTime(isoString) {
  const d = new Date(isoString)
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDuration(seconds) {
  if (seconds == null || Number.isNaN(seconds)) return '—'
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return s === 0 ? `${m}m` : `${m}m ${s}s`
}
