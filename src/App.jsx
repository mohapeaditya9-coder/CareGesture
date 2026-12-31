import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Check, Sparkles, Bell, SlidersHorizontal } from 'lucide-react'
import { Layout } from './components/Layout'
import { HeroBanner } from './components/HeroBanner'
import { ToastContainer, Modal } from './components/ToastAndModal'
import { PatientView } from './screens/PatientView'
import { CaregiverDashboard } from './screens/CaregiverDashboard'
import { RequestHistory } from './screens/RequestHistory'
import { GestureStudio } from './screens/GestureStudio'
import { CalibrationWizard } from './screens/CalibrationWizard'
import { ModelResults } from './screens/ModelResults'
import { LoginScreen } from './screens/LoginScreen'
import { FamilyView } from './screens/FamilyView'
import { NotificationsView } from './screens/NotificationsView'
import { DatabaseView } from './screens/DatabaseView'
import {
  DEFAULT_GESTURES,
  DEFAULT_SETTINGS,
  INITIAL_QUEUE,
  INITIAL_HISTORY,
} from './data/mockData'
import { createTranslator, getSpeechLang } from './data/translations'

const STORAGE_KEY_GESTURES = 'caregesture_gestures_v1'
const STORAGE_KEY_SETTINGS = 'caregesture_settings_v1'
const STORAGE_KEY_THEME = 'caregesture_theme_v1'
const STORAGE_KEY_LANG = 'caregesture_lang_v1'
const STORAGE_KEY_SESSION = 'caregesture_session_v1'

/**
 * CareGesture — Clickable UI Prototype (Multilingual: en, hi, mr, es)
 * --------------------------------------------------------------------------
 * BACKEND_HOOK: Replace local state mutations with API calls to your
 * Streamlit / FastAPI / Python backend.
 */
export default function App() {
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SESSION)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [activeScreen, setActiveScreen] = useState(() =>
    session?.role === 'caregiver' ? 'caregiver' : 'patient'
  )
  const [role, setRole] = useState(() => session?.role || 'patient')
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_LANG) || 'en'
    } catch {
      return 'en'
    }
  })

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_THEME) || 'light'
    } catch {
      return 'light'
    }
  })

  const [gestures, setGestures] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_GESTURES)
      if (!saved) return DEFAULT_GESTURES
      const parsed = JSON.parse(saved)
      if (!Array.isArray(parsed)) return DEFAULT_GESTURES
      // Auto-include newly added default gestures (e.g. emergency V-sign)
      const existingIds = new Set(parsed.map((g) => g.id))
      const missing = DEFAULT_GESTURES.filter((g) => !existingIds.has(g.id))
      if (!missing.length) return parsed
      const withoutNeutral = parsed.filter((g) => g.id !== 'relaxed_hand')
      const neutral = parsed.find((g) => g.id === 'relaxed_hand')
      const missingNonNeutral = missing.filter((g) => g.id !== 'relaxed_hand')
      const merged = [...withoutNeutral, ...missingNonNeutral]
      if (neutral) merged.push(neutral)
      else if (missing.some((g) => g.id === 'relaxed_hand')) {
        merged.push(DEFAULT_GESTURES.find((g) => g.id === 'relaxed_hand'))
      }
      return merged
    } catch {
      return DEFAULT_GESTURES
    }
  })

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS)
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS
    } catch {
      return DEFAULT_SETTINGS
    }
  })

  const [queue, setQueue] = useState(INITIAL_QUEUE)
  const [history, setHistory] = useState(INITIAL_HISTORY)
  const [familyNotes, setFamilyNotes] = useState([
    {
      id: 'note-welcome',
      text: 'Thinking of you — call anytime you need anything ❤️',
      from: 'Family (Rohan)',
      createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    },
  ])
  const [acknowledgedTodayCount, setAcknowledgedTodayCount] = useState(4)
  const [speechEnabled, setSpeechEnabled] = useState(false)
  const [muted, setMuted] = useState(false)
  const [toasts, setToasts] = useState([])
  const [showLogin, setShowLogin] = useState(() => !session)
  const [demoModalOpen, setDemoModalOpen] = useState(false)
  const [emergencyAlert, setEmergencyAlert] = useState(null)
  const [tick, setTick] = useState(0)

  const escalationTimersRef = useRef([])
  const t = useMemo(() => createTranslator(lang), [lang])

  // Apply light/dark theme token attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  // Apply document lang attribute and persist selected language
  useEffect(() => {
    document.documentElement.setAttribute('lang', lang)
    try {
      localStorage.setItem(STORAGE_KEY_LANG, lang)
    } catch {
      // ignore storage errors
    }
  }, [lang])

  // Update relative timestamps every 15 seconds
  useEffect(() => {
    const id = setInterval(() => setTick((v) => v + 1), 15000)
    return () => clearInterval(id)
  }, [])

  // Cleanup escalation demo timers on unmount
  useEffect(() => {
    return () => {
      escalationTimersRef.current.forEach(clearTimeout)
    }
  }, [])

  const addToast = ({ message, variant = 'info', actionLabel, onAction, duration = 5000 }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev.slice(-2), { id, message, variant, actionLabel, onAction }])
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id))
      }, duration)
    }
  }

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }

  // Subtle attentive 3-tone chime via Web Audio API for emergency alerts
  const playEmergencyChime = () => {
    if (muted) return
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      const notes = [660, 880, 660]
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq
        const start = ctx.currentTime + i * 0.22
        gain.gain.setValueAtTime(0.001, start)
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.03)
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(start)
        osc.stop(start + 0.21)
      })
    } catch {
      // ignore audio errors if browser blocks autoplay
    }
  }

  // Browser Web Speech API helper (uses current language voice code)
  const speakText = (text, force = false) => {
    if (muted || (!speechEnabled && !force)) return
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = getSpeechLang(lang)
        utterance.rate = 0.95
        window.speechSynthesis.speak(utterance)
      }
    } catch {
      // ignore speech errors on unsupported devices
    }
  }

  const handleRoleChange = (nextRole) => {
    setRole(nextRole)
    if (nextRole === 'patient') setActiveScreen('patient')
    if (nextRole === 'caregiver') setActiveScreen('caregiver')
  }

  const handleNavigate = (screenId) => {
    setActiveScreen(screenId)
    if (screenId === 'patient') setRole('patient')
    if (screenId === 'caregiver' || screenId === 'history' || screenId === 'results') {
      setRole('caregiver')
    }
  }

  const handleLogin = (nextSession) => {
    setSession(nextSession)
    setShowLogin(false)
    setRole(nextSession.role)
    setActiveScreen(nextSession.role === 'caregiver' ? 'caregiver' : 'patient')
    try {
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(nextSession))
    } catch {
      // ignore storage errors
    }
    addToast({
      message: `${t('nav.signedInAs')}: ${nextSession.name} (${nextSession.id})`,
      variant: 'success',
      duration: 3600,
    })
  }

  const handleSignOut = () => {
    setSession(null)
    setShowLogin(true)
    try {
      localStorage.removeItem(STORAGE_KEY_SESSION)
    } catch {
      // ignore storage errors
    }
  }

  const handleSendRequest = ({ requestType, text, gestureId, source }) => {
    const isEmergency = requestType === 'emergency'
    const localizedText = text || t(`requests.${requestType}.text`)
    const roomLabel =
      session?.role === 'patient'
        ? `${session.room} (${session.name} • ${session.id})`
        : 'Room 204'
    const newReq = {
      id: `req-${Date.now()}`,
      requestType,
      text: localizedText,
      gestureId,
      source,
      createdAt: new Date().toISOString(),
      status: 'pending',
      // Emergency requests jump straight to urgent/overdue visual emphasis
      escalationLevel: isEmergency ? 2 : 0,
      room: roomLabel,
      patientId: session?.role === 'patient' ? session.id : 'PT-204',
    }
    setQueue((prev) => [newReq, ...prev])
    if (isEmergency) {
      // Immediate prominent alert to caregivers (chime + voice + urgent modal + banner)
      playEmergencyChime()
      speakText(localizedText, true)
      setEmergencyAlert(newReq)
    } else {
      speakText(localizedText)
    }
    addToast({
      message: t('toasts.sent', { text: localizedText }),
      variant: isEmergency ? 'error' : 'success',
      duration: isEmergency ? 7000 : 3800,
    })
  }

  const handleAcknowledge = (reqId) => {
    const item = queue.find((r) => r.id === reqId)
    if (!item) return

    const displayText = t(`requests.${item.requestType}.text`)
    const ackedAt = new Date().toISOString()
    const responseTimeSec = Math.max(
      1,
      Math.round((Date.now() - new Date(item.createdAt).getTime()) / 1000)
    )
    const historyEntry = {
      id: `hist-${Date.now()}`,
      requestType: item.requestType,
      text: item.text,
      source: item.source,
      createdAt: item.createdAt,
      acknowledgedAt: ackedAt,
      responseTimeSec,
      status: item.escalationLevel >= 2 ? 'overdue' : 'acknowledged',
      room:
        session?.role === 'caregiver'
          ? `${item.room} • ${session.name} (${session.id})`
          : item.room,
    }

    setQueue((prev) => prev.filter((r) => r.id !== reqId))
    setHistory((prev) => [historyEntry, ...prev])
    setAcknowledgedTodayCount((c) => c + 1)
    if (emergencyAlert?.id === reqId) setEmergencyAlert(null)

    addToast({
      message: t('toasts.acked', { text: displayText }),
      variant: 'success',
      actionLabel: t('toasts.undo'),
      duration: 7000,
      onAction: () => {
        setQueue((prev) => [item, ...prev])
        setHistory((prev) => prev.filter((h) => h.id !== historyEntry.id))
        setAcknowledgedTodayCount((c) => Math.max(0, c - 1))
      },
    })
  }

  const handleSimulateOverdue = () => {
    const reqId = `req-sim-${Date.now()}`
    const waterText = t('requests.water.text')
    const sample = {
      id: reqId,
      requestType: 'water',
      text: waterText,
      gestureId: 'thumb_pinky',
      source: 'Gesture',
      createdAt: new Date().toISOString(),
      status: 'pending',
      escalationLevel: 0,
      room: 'Room 204',
    }
    setQueue((prev) => [sample, ...prev])
    speakText(waterText)
    addToast({
      message: t('toasts.simAdded'),
      variant: 'info',
      duration: 4500,
    })

    const t1 = setTimeout(() => {
      setQueue((prev) =>
        prev.map((r) => (r.id === reqId ? { ...r, escalationLevel: 1 } : r))
      )
    }, 3500)

    const t2 = setTimeout(() => {
      setQueue((prev) =>
        prev.map((r) => (r.id === reqId ? { ...r, escalationLevel: 2 } : r))
      )
      speakText(`${t('status.overdue')}: ${waterText}`)
    }, 7500)

    escalationTimersRef.current.push(t1, t2)
  }

  const handleExportCsv = (rows) => {
    const header = ['Request', 'Source', 'Status', 'Created', 'Acknowledged', 'ResponseTimeSec', 'Room']
    const csvLines = [
      header.join(','),
      ...rows.map((r) =>
        [
          `"${String(r.text).replace(/"/g, '""')}"`,
          r.source,
          r.status,
          r.createdAt,
          r.acknowledgedAt,
          r.responseTimeSec,
          `"${r.room}"`,
        ].join(',')
      ),
    ]
    try {
      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'caregesture-history-mock.csv'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      // Fallback: toast still confirms UI action
    }
    addToast({
      message: t('toasts.exported', { count: rows.length }),
      variant: 'success',
    })
  }

  const handleSaveStudio = (nextGestures, nextSettings) => {
    setGestures(nextGestures)
    setSettings(nextSettings)
    try {
      localStorage.setItem(STORAGE_KEY_GESTURES, JSON.stringify(nextGestures))
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(nextSettings))
    } catch {
      // ignore storage errors
    }
    addToast({
      message: t('toasts.saved'),
      variant: 'success',
    })
  }

  const handleResetStudio = () => {
    setGestures(DEFAULT_GESTURES)
    setSettings(DEFAULT_SETTINGS)
    try {
      localStorage.removeItem(STORAGE_KEY_GESTURES)
      localStorage.removeItem(STORAGE_KEY_SETTINGS)
    } catch {
      // ignore storage errors
    }
    addToast({
      message: t('toasts.reset'),
      variant: 'info',
    })
  }

  const handleSendFamilyNote = (text) => {
    const newNote = {
      id: `note-${Date.now()}`,
      text,
      from: session?.name ? `${session.name}` : 'Family',
      createdAt: new Date().toISOString(),
    }
    setFamilyNotes((prev) => [newNote, ...prev])
    addToast({
      message: `${t('family.noteBannerLabel')}: "${text}"`,
      variant: 'success',
      duration: 3600,
    })
  }

  const pendingCount = queue.length
  const overdueCount = queue.filter((r) => r.escalationLevel >= 2).length
  const avgResponseSec = useMemo(() => {
    const valid = history.filter((h) => typeof h.responseTimeSec === 'number')
    if (!valid.length) return 42
    return Math.round(valid.reduce((sum, h) => sum + h.responseTimeSec, 0) / valid.length)
  }, [history])
  const activeGesturesCount = gestures.filter((g) => g.mappedRequestId !== 'neutral').length
  const activeRoomLabel = session?.role === 'patient'
    ? String(session.room || 'Room 204').split('•')[0].trim()
    : 'Room 204'

  const loginStats = {
    gesturesCount: activeGesturesCount,
    pendingCount,
    avgResponseSec,
    activeRoom: activeRoomLabel,
  }

  const nowStamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const screenHero = useMemo(() => {
    switch (activeScreen) {
      case 'patient':
        return (
          <HeroBanner
            compact
            eyebrow="Live Hand-Gesture Communication"
            title={t('patient.title')}
            subtitle={t('patient.subtitle')}
            actions={
              <>
                <button
                  type="button"
                  onClick={() => setActiveScreen('calibration')}
                  className="cg-hero-btn-white inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-[14px]"
                >
                  <Sparkles size={15} aria-hidden="true" />
                  <span>{t('patient.setupBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('caregiver')}
                  className="cg-hero-btn-glass inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-[14px]"
                >
                  <Bell size={15} aria-hidden="true" />
                  <span>{t('nav.caregiverFull')}</span>
                </button>
              </>
            }
            snapshot={{
              title: 'Live Care Snapshot',
              statusLabel: 'Active Session',
              metrics: [
                { label: 'Active Gestures', value: activeGesturesCount, color: 'var(--brand-primary)' },
                { label: 'Avg Response', value: avgResponseSec, unit: 'sec', color: '#059669', unitColor: '#047857' },
                { label: 'Pending Alerts', value: pendingCount, color: overdueCount > 0 ? 'var(--status-overdue-fg)' : 'var(--text-primary)' },
                { label: 'Room', value: activeRoomLabel, color: 'var(--text-primary)' },
              ],
              footer: `Updated: ${nowStamp} • On-device MediaPipe`,
            }}
          />
        )
      case 'caregiver':
        return (
          <HeroBanner
            compact
            eyebrow="Real-Time Escalation Monitor"
            title={t('caregiver.title')}
            subtitle={t('caregiver.subtitle')}
            snapshot={{
              title: 'Queue Snapshot',
              statusLabel: overdueCount > 0 ? `${overdueCount} Overdue` : 'Queue Active',
              metrics: [
                { label: t('caregiver.pendingLabel'), value: pendingCount, color: 'var(--brand-primary)' },
                { label: t('caregiver.ackTodayLabel'), value: acknowledgedTodayCount, color: '#059669' },
                { label: t('caregiver.overdueLabel'), value: overdueCount, color: overdueCount > 0 ? 'var(--status-overdue-fg)' : 'var(--text-primary)' },
                { label: 'Avg Response', value: avgResponseSec, unit: 'sec', color: 'var(--text-primary)' },
              ],
              footer: `Updated: ${nowStamp} • Live prototype feed`,
            }}
          />
        )
      case 'family':
        return (
          <HeroBanner
            compact
            eyebrow="Connected Family Care"
            title={t('nav.familyFull')}
            subtitle="Follow live comfort updates and send reassuring notes directly to the bedside."
          />
        )
      case 'history':
        return (
          <HeroBanner
            compact
            eyebrow="Complete Care Audit Log"
            title={t('nav.historyFull')}
            subtitle="Search, filter, sort, and export past patient gesture and button requests."
          />
        )
      case 'studio':
        return (
          <HeroBanner
            compact
            eyebrow="Personalized Gesture Mapping"
            title={t('nav.studioFull')}
            subtitle="Remap hand poses, customize spoken request labels, and tune detection comfort."
            actions={
              <button
                type="button"
                onClick={() => setActiveScreen('calibration')}
                className="cg-hero-btn-white inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-[14px]"
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                <span>{t('nav.calibration')}</span>
              </button>
            }
          />
        )
      case 'calibration':
        return (
          <HeroBanner
            compact
            eyebrow="Guided 4-Step Setup"
            title={t('nav.calibration')}
            subtitle="Tailor lighting and gesture hold comfort for effortless bedside detection."
          />
        )
      case 'results':
        return (
          <HeroBanner
            compact
            eyebrow="Prototype Evaluation Metrics"
            title={t('results.title')}
            subtitle={t('results.subtitle')}
          />
        )
      case 'notifications':
        return (
          <HeroBanner
            compact
            eyebrow="Live Alert Center"
            title="Notifications"
            subtitle="Review urgent alerts, pending requests, family notes, and voice alert preferences."
            snapshot={{
              metrics: [
                { label: 'Active Alerts', value: pendingCount },
                { label: 'Urgent', value: overdueCount },
                { label: 'Family Notes', value: familyNotes.length },
                { label: 'Sound', value: muted ? 'Muted' : 'On' },
              ],
            }}
          />
        )
      case 'database':
        return (
          <HeroBanner
            compact
            eyebrow="Local Prototype Storage"
            title="Care Database"
            subtitle="Browse combined request logs, saved patient & caregiver profiles, and gesture mappings."
            snapshot={{
              metrics: [
                { label: 'Requests', value: queue.length + history.length },
                { label: 'Live Queue', value: queue.length },
                { label: 'History Rows', value: history.length },
                { label: 'Gestures', value: gestures.length },
              ],
            }}
          />
        )
      default:
        return null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeScreen, lang, activeGesturesCount, avgResponseSec, pendingCount, overdueCount, acknowledgedTodayCount, activeRoomLabel, familyNotes.length, muted, queue.length, history.length, gestures.length, tick])

  if (showLogin) {
    return (
      <>
        <LoginScreen
          t={t}
          lang={lang}
          onChangeLang={setLang}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          onLogin={handleLogin}
          onSkip={() => setShowLogin(false)}
          onNavigateDirect={(screenId) => {
            setShowLogin(false)
            handleNavigate(screenId)
          }}
          stats={loginStats}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  return (
    <>
      <Layout
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        role={role}
        onRoleChange={handleRoleChange}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        lang={lang}
        onChangeLang={setLang}
        t={t}
        pendingCount={pendingCount}
        overdueCount={overdueCount}
        onOpenCalibration={() => setActiveScreen('calibration')}
        onOpenDemoHelp={() => setDemoModalOpen(true)}
        session={session}
        onSignOut={handleSignOut}
        hero={screenHero}
      >
        {activeScreen === 'patient' && (
          <PatientView
            gestures={gestures}
            settings={settings}
            t={t}
            latestFamilyNote={familyNotes[0] || null}
            onSendRequest={handleSendRequest}
            onOpenCalibration={() => setActiveScreen('calibration')}
          />
        )}

        {activeScreen === 'family' && (
          <FamilyView
            session={session}
            queue={queue}
            history={history}
            familyNotes={familyNotes}
            onSendFamilyNote={handleSendFamilyNote}
            t={t}
            tick={tick}
          />
        )}

        {activeScreen === 'caregiver' && (
          <CaregiverDashboard
            queue={queue}
            acknowledgedTodayCount={acknowledgedTodayCount}
            speechEnabled={speechEnabled}
            muted={muted}
            t={t}
            onToggleSpeech={() => {
              setSpeechEnabled((s) => {
                const next = !s
                addToast({
                  message: next ? t('toasts.speechOn') : t('toasts.speechOff'),
                  variant: 'info',
                  duration: 3000,
                })
                return next
              })
            }}
            onToggleMute={() => setMuted((m) => !m)}
            onAcknowledge={handleAcknowledge}
            onSimulateOverdue={handleSimulateOverdue}
            onSpeakText={speakText}
            tick={tick}
          />
        )}

        {activeScreen === 'history' && (
          <RequestHistory history={history} t={t} onExportCsv={handleExportCsv} />
        )}

        {activeScreen === 'notifications' && (
          <NotificationsView
            queue={queue}
            familyNotes={familyNotes}
            speechEnabled={speechEnabled}
            muted={muted}
            onToggleSpeech={() => {
              setSpeechEnabled((s) => {
                const next = !s
                addToast({
                  message: next ? t('toasts.speechOn') : t('toasts.speechOff'),
                  variant: 'info',
                  duration: 3000,
                })
                return next
              })
            }}
            onToggleMute={() => setMuted((m) => !m)}
            onAcknowledge={handleAcknowledge}
            onSimulateOverdue={handleSimulateOverdue}
            onSpeakText={speakText}
            onOpenCaregiver={() => handleNavigate('caregiver')}
            t={t}
            tick={tick}
          />
        )}

        {activeScreen === 'database' && (
          <DatabaseView
            queue={queue}
            history={history}
            gestures={gestures}
            onExportCsv={handleExportCsv}
            t={t}
          />
        )}

        {activeScreen === 'studio' && (
          <GestureStudio
            gestures={gestures}
            settings={settings}
            t={t}
            onSave={handleSaveStudio}
            onReset={handleResetStudio}
          />
        )}

        {activeScreen === 'calibration' && (
          <CalibrationWizard
            gestures={gestures}
            t={t}
            onComplete={(recordedCount) => {
              addToast({
                message: t('toasts.calibrationDone', {
                  count: recordedCount,
                  total: gestures.length,
                }),
                variant: 'success',
              })
              setActiveScreen('patient')
              setRole('patient')
            }}
            onCancel={() => {
              setActiveScreen('patient')
              setRole('patient')
            }}
          />
        )}

        {activeScreen === 'results' && <ModelResults t={t} />}
      </Layout>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <Modal
        open={Boolean(emergencyAlert)}
        title={t('caregiver.urgentAlertTitle')}
        onClose={() => setEmergencyAlert(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEmergencyAlert(null)}
              className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[16px]"
            >
              {t('caregiver.urgentAlertDismiss')}
            </button>
            <button
              type="button"
              onClick={() => {
                setEmergencyAlert(null)
                setRole('caregiver')
                setActiveScreen('caregiver')
              }}
              className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[16px]"
            >
              {t('caregiver.urgentAlertView')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (emergencyAlert) handleAcknowledge(emergencyAlert.id)
                setEmergencyAlert(null)
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[48px] rounded-xl font-bold text-[16px]"
              style={{ backgroundColor: 'var(--status-overdue-border)', color: '#ffffff' }}
            >
              <Check size={18} strokeWidth={2.5} aria-hidden="true" />
              <span>{t('caregiver.urgentAlertAck')}</span>
            </button>
          </>
        }
      >
        {emergencyAlert && (
          <div className="space-y-4">
            <div
              className="rounded-xl border-2 p-4 flex items-start gap-3"
              style={{
                backgroundColor: 'var(--status-overdue-bg)',
                borderColor: 'var(--status-overdue-border)',
                color: 'var(--status-overdue-fg)',
              }}
            >
              <AlertTriangle size={26} className="shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-[19px] font-bold">{t('requests.emergency.text')}</p>
                <p className="text-[16px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  {emergencyAlert.room} • {t(`source.${emergencyAlert.source}`)}
                </p>
              </div>
            </div>
            <p className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
              {t('common.footerDisclaimer')}
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={demoModalOpen}
        title={t('nav.aboutTitle')}
        onClose={() => setDemoModalOpen(false)}
        footer={
          <button
            type="button"
            onClick={() => setDemoModalOpen(false)}
            className="cg-btn-primary px-5 py-2.5 min-h-[48px] text-[16px]"
          >
            {t('nav.gotIt')}
          </button>
        }
      >
        <div className="space-y-3 leading-relaxed">
          <p>{t('nav.aboutBody1')}</p>
          <p>{t('nav.aboutBody2')}</p>
          <p>{t('nav.aboutBody3')}</p>
        </div>
      </Modal>
    </>
  )
}
