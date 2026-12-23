import React, { useEffect, useRef, useState } from 'react'
import {
  Camera,
  Hand,
  CheckCircle2,
  Sparkles,
  Play,
  SlidersHorizontal,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { GestureIcon, HandLandmarkOverlay } from '../components/GestureIcons'
import { CircularProgressRing, ErrorBanner, SkeletonCard } from '../components/StatusComponents'
import { REQUEST_TYPES } from '../data/mockData'

/**
 * Screen 1: Patient View
 * --------------------------------------------------------------------------
 * Calm, tablet/laptop-friendly full-screen communication surface.
 * - Large live camera preview with hand-landmark overlay placeholder
 * - Big 3-state status banner (confidence-free — ZERO technical numbers shown)
 * - 6 gesture guide cards
 * - 5 very large manual request buttons (always visible fallback, >= 68px tall)
 * - Disclaimer footer: "Prototype for basic communication only. Not for emergencies."
 *
 * BACKEND_HOOK: Replace the simulated camera box with a <video> or Streamlit
 * WebRTC frame feed, and drive `detectionState` from MediaPipe Hands + your
 * Python classifier's stabilized output (without exposing raw probabilities).
 */
export function PatientView({
  gestures,
  settings,
  onSendRequest,
  onOpenCalibration,
}) {
  // 3-state patient status: 'idle' | 'holding' | 'sent'
  const [detectionState, setDetectionState] = useState('idle')
  const [holdProgress, setHoldProgress] = useState(0)
  const [activeGesture, setActiveGesture] = useState(null)
  const [sentMessage, setSentMessage] = useState('')

  // Prototype error / loading states for demo review
  const [cameraError, setCameraError] = useState(false)
  const [modelError, setModelError] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedSimGestureId, setSelectedSimGestureId] = useState('thumb_pinky')
  const [showSimControls, setShowSimControls] = useState(true)

  const holdTimerRef = useRef(null)
  const resetTimerRef = useRef(null)

  const clearTimers = () => {
    if (holdTimerRef.current) clearInterval(holdTimerRef.current)
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    holdTimerRef.current = null
    resetTimerRef.current = null
  }

  useEffect(() => clearTimers, [])

  const getRequestMeta = (mappedRequestId) =>
    REQUEST_TYPES.find((r) => r.id === mappedRequestId) || REQUEST_TYPES[0]

  // Simulate holding a gesture until the circular progress ring fills, then send
  const simulateGestureHold = (gestureId) => {
    const gesture = gestures.find((g) => g.id === gestureId) || gestures[0]
    if (!gesture || gesture.mappedRequestId === 'neutral') {
      clearTimers()
      setActiveGesture(gesture)
      setDetectionState('idle')
      setHoldProgress(0)
      return
    }
    if (cameraError || modelError) {
      setCameraError(false)
      setModelError(false)
    }

    clearTimers()
    setActiveGesture(gesture)
    setDetectionState('holding')
    setHoldProgress(0)

    const holdMs = Math.max(800, Math.round(settings.holdDurationSec * 1000))
    const startedAt = Date.now()

    holdTimerRef.current = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - startedAt) / holdMs) * 100)
      setHoldProgress(pct)
      if (pct >= 100) {
        clearInterval(holdTimerRef.current)
        holdTimerRef.current = null
        const text = gesture.requestText || getRequestMeta(gesture.mappedRequestId).defaultText
        setSentMessage(text)
        setDetectionState('sent')
        onSendRequest({
          requestType: gesture.mappedRequestId,
          text,
          gestureId: gesture.id,
          source: 'Gesture',
        })
        resetTimerRef.current = setTimeout(() => {
          setDetectionState('idle')
          setHoldProgress(0)
          setActiveGesture(null)
        }, 3200)
      }
    }, 45)
  }

  // Manual fallback button press — immediate, reliable request sending
  const handleManualPress = (reqType) => {
    clearTimers()
    const matchingGesture = gestures.find((g) => g.mappedRequestId === reqType.id)
    const text = matchingGesture?.requestText || reqType.defaultText
    setActiveGesture(matchingGesture || { iconKey: reqType.id, name: reqType.label })
    setSentMessage(text)
    setDetectionState('sent')
    onSendRequest({
      requestType: reqType.id,
      text,
      gestureId: matchingGesture?.id || 'manual',
      source: 'Manual',
    })
    resetTimerRef.current = setTimeout(() => {
      setDetectionState('idle')
      setHoldProgress(0)
      setActiveGesture(null)
    }, 3000)
  }

  const manualButtons = REQUEST_TYPES.filter((r) => r.id !== 'neutral')

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="cg-skeleton h-9 w-56" />
          <button
            type="button"
            onClick={() => setIsLoading(false)}
            className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[16px]"
          >
            Stop loading preview
          </button>
        </div>
        <SkeletonCard lines={4} heightClass="h-[340px]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="cg-skeleton h-20 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page title & quick setup action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Patient Communication
          </h1>
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            Show a hand gesture or tap a large button below.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCalibration}
          className="cg-btn-secondary inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[52px] text-[17px] self-start sm:self-auto"
        >
          <Sparkles size={19} aria-hidden="true" />
          <span>First-time setup</span>
        </button>
      </div>

      {/* Error banners (prototype testable) */}
      {cameraError && (
        <ErrorBanner
          type="camera"
          onRetry={() => setCameraError(false)}
          onDismiss={() => setCameraError(false)}
        />
      )}
      {modelError && (
        <ErrorBanner
          type="model"
          onRetry={() => setModelError(false)}
          onDismiss={() => setModelError(false)}
        />
      )}

      {/* Primary Camera Preview + 3-State Status Banner */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch" aria-label="Gesture camera and status">
        {/* Camera preview card */}
        <div className="xl:col-span-7 cg-card p-3 sm:p-4 flex flex-col gap-3">
          <div
            className="relative rounded-2xl overflow-hidden flex items-center justify-center min-h-[280px] sm:min-h-[360px]"
            style={{
              backgroundColor: 'var(--camera-bg)',
              color: 'var(--camera-fg)',
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(69,192,205,0.16), transparent 62%)',
            }}
            aria-label="Live camera preview placeholder with hand-landmark overlay"
          >
            {/* Subtle top bar inside camera preview */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <span
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[14px] font-semibold"
                style={{ backgroundColor: 'rgba(10, 26, 32, 0.72)', color: '#edf5f7' }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: cameraError
                      ? '#ef4444'
                      : detectionState === 'holding'
                        ? '#f59e0b'
                        : '#34d399',
                  }}
                />
                <Camera size={15} aria-hidden="true" />
                <span>{cameraError ? 'Camera offline' : 'Camera preview (placeholder)'}</span>
              </span>

              <span
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[14px] font-medium"
                style={{ backgroundColor: 'rgba(10, 26, 32, 0.72)', color: '#c8dfe5' }}
              >
                Hand overlay ready
              </span>
            </div>

            {/* Hand Landmark Overlay Placeholder */}
            <div className="flex flex-col items-center justify-center px-6 pt-12 pb-8 text-center">
              {cameraError ? (
                <div className="space-y-3 max-w-sm">
                  <AlertCircle size={48} className="mx-auto text-red-400" aria-hidden="true" />
                  <p className="text-[20px] font-semibold">Camera unavailable</p>
                  <p className="text-[16px] opacity-80">
                    Use the large buttons below to send your request.
                  </p>
                </div>
              ) : (
                <>
                  <HandLandmarkOverlay
                    active={detectionState === 'sent'}
                    detected={detectionState === 'holding' || detectionState === 'sent'}
                    pose={activeGesture?.iconKey || 'assistance'}
                  />
                  {detectionState === 'idle' && (
                    <p
                      className="mt-2 text-[17px] font-medium px-4 py-1.5 rounded-full"
                      style={{ backgroundColor: 'rgba(10, 26, 32, 0.65)', color: '#d7ebef' }}
                    >
                      Place one hand inside the frame
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Big 3-State Confidence-Free Status Banner */}
        <div
          className="xl:col-span-5 cg-card p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-6"
          role="status"
          aria-live="polite"
          style={{
            borderWidth: '2px',
            borderColor:
              detectionState === 'sent'
                ? 'var(--status-ack-border)'
                : detectionState === 'holding'
                  ? 'var(--status-pending-border)'
                  : 'var(--border-default)',
            backgroundColor:
              detectionState === 'sent'
                ? 'var(--status-ack-bg)'
                : detectionState === 'holding'
                  ? 'var(--status-pending-bg)'
                  : 'var(--bg-surface)',
          }}
        >
          {detectionState === 'idle' && (
            <>
              <div
                className="w-28 h-28 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--status-neutral-bg)',
                  color: 'var(--status-neutral-fg)',
                  border: '2px solid var(--status-neutral-border)',
                }}
              >
                <Hand size={52} strokeWidth={2} aria-hidden="true" />
              </div>
              <div className="space-y-2 max-w-sm">
                <p
                  className="text-[30px] sm:text-[34px] font-bold leading-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  No hand detected
                </p>
                <p className="text-[19px]" style={{ color: 'var(--text-secondary)' }}>
                  Lift your hand gently in front of the camera, or tap a request button below.
                </p>
              </div>
            </>
          )}

          {detectionState === 'holding' && (
            <>
              <CircularProgressRing
                progress={holdProgress}
                size={136}
                strokeWidth={11}
                color="var(--status-pending-border)"
                trackColor="var(--bg-surface)"
                label="Holding gesture steady"
              >
                <div style={{ color: 'var(--status-pending-fg)' }}>
                  <GestureIcon type={activeGesture?.iconKey || 'assistance'} size={54} />
                </div>
              </CircularProgressRing>
              <div className="space-y-2 max-w-sm">
                <p
                  className="text-[32px] sm:text-[36px] font-bold leading-tight"
                  style={{ color: 'var(--status-pending-fg)' }}
                >
                  Hold steady...
                </p>
                <p className="text-[19px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  {activeGesture?.name ? `Seeing "${activeGesture.name}"` : 'Keep your hand still'}
                </p>
              </div>
            </>
          )}

          {detectionState === 'sent' && (
            <>
              <div
                className="w-28 h-28 rounded-full flex items-center justify-center cg-check-pop"
                style={{
                  backgroundColor: 'var(--status-ack-border)',
                  color: '#ffffff',
                }}
              >
                <CheckCircle2 size={62} strokeWidth={2.4} aria-hidden="true" />
              </div>
              <div className="space-y-2 max-w-sm">
                <p
                  className="text-[32px] sm:text-[36px] font-bold leading-tight"
                  style={{ color: 'var(--status-ack-fg)' }}
                >
                  Request sent
                </p>
                <p className="text-[20px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {sentMessage}
                </p>
                <p className="text-[17px]" style={{ color: 'var(--text-secondary)' }}>
                  A caregiver has been notified.
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      {/* FIVE Very Large Manual Request Buttons (always visible fallback) */}
      <section aria-labelledby="manual-requests-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="manual-requests-heading" className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
            Quick request buttons
          </h2>
          <p className="text-[16px]" style={{ color: 'var(--text-secondary)' }}>
            Tap anytime if gestures are tiring or camera is off.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {manualButtons.map((req) => {
            const isDiscomfort = req.id === 'discomfort'
            const isComfort = req.id === 'comfort'
            return (
              <button
                key={req.id}
                type="button"
                onClick={() => handleManualPress(req)}
                className="cg-card p-5 min-h-[88px] sm:min-h-[120px] flex sm:flex-col items-center sm:justify-center gap-4 sm:gap-2.5 text-left sm:text-center transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  borderWidth: '2px',
                  borderColor: isDiscomfort
                    ? 'var(--status-overdue-border)'
                    : isComfort
                      ? 'var(--status-ack-border)'
                      : 'var(--brand-primary)',
                }}
              >
                <span
                  className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isDiscomfort
                      ? 'var(--status-overdue-bg)'
                      : isComfort
                        ? 'var(--status-ack-bg)'
                        : 'var(--brand-tint)',
                    color: isDiscomfort
                      ? 'var(--status-overdue-fg)'
                      : isComfort
                        ? 'var(--status-ack-fg)'
                        : 'var(--brand-primary)',
                  }}
                >
                  <GestureIcon type={req.id} size={36} />
                </span>
                <span className="text-[20px] font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                  {req.label}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Six Gesture Guide Cards */}
      <section aria-labelledby="gesture-guide-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="gesture-guide-heading" className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
            Hand gesture guide
          </h2>
          <p className="text-[16px]" style={{ color: 'var(--text-secondary)' }}>
            Click any card to preview a gesture hold.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gestures.map((gesture) => {
            const reqMeta = getRequestMeta(gesture.mappedRequestId)
            const isNeutral = gesture.mappedRequestId === 'neutral'
            const isCurrent = activeGesture?.id === gesture.id && detectionState === 'holding'
            return (
              <button
                key={gesture.id}
                type="button"
                onClick={() => simulateGestureHold(gesture.id)}
                className="cg-card p-5 text-left flex items-start gap-4 min-h-[104px] transition-colors hover:border-[var(--brand-primary)]"
                style={{
                  borderColor: isCurrent ? 'var(--brand-primary)' : undefined,
                  borderWidth: isCurrent ? '2px' : '1px',
                }}
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isNeutral ? 'var(--status-neutral-bg)' : 'var(--brand-tint)',
                    color: isNeutral ? 'var(--status-neutral-fg)' : 'var(--brand-primary)',
                  }}
                >
                  <GestureIcon type={gesture.iconKey} size={36} />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                      {gesture.name}
                    </span>
                    <span
                      className="text-[13px] font-semibold px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: isNeutral ? 'var(--status-neutral-bg)' : 'var(--bg-subtle)',
                        color: isNeutral ? 'var(--status-neutral-fg)' : 'var(--text-secondary)',
                      }}
                    >
                      {reqMeta.label}
                    </span>
                  </div>
                  <p className="text-[16px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                    {gesture.hint}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Subtle Prototype Simulation Bar (for reviewer testing without cluttering patient view) */}
      <section className="cg-card-subtle overflow-hidden" aria-label="Prototype simulation controls">
        <button
          type="button"
          onClick={() => setShowSimControls((s) => !s)}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-[16px] font-semibold min-h-[52px]"
          style={{ color: 'var(--text-secondary)' }}
          aria-expanded={showSimControls}
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal size={18} aria-hidden="true" />
            Prototype Simulation Controls (UI Demo Only)
          </span>
          {showSimControls ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {showSimControls && (
          <div className="px-5 pb-5 pt-2 border-t flex flex-wrap items-center gap-3" style={{ borderColor: 'var(--border-default)' }}>
            <label className="text-[15px] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="sim-gesture">
              Gesture to simulate:
            </label>
            <select
              id="sim-gesture"
              value={selectedSimGestureId}
              onChange={(e) => setSelectedSimGestureId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border text-[16px] min-h-[48px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-strong)',
              }}
            >
              {gestures
                .filter((g) => g.mappedRequestId !== 'neutral')
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} → {getRequestMeta(g.mappedRequestId).label}
                  </option>
                ))}
            </select>

            <button
              type="button"
              onClick={() => simulateGestureHold(selectedSimGestureId)}
              className="cg-btn-primary inline-flex items-center gap-2 px-5 py-2.5 min-h-[48px] text-[16px]"
            >
              <Play size={17} aria-hidden="true" />
              <span>Simulate hold</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCameraError((v) => !v)
                setModelError(false)
              }}
              className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[15px]"
            >
              {cameraError ? 'Clear camera error' : 'Test camera error'}
            </button>

            <button
              type="button"
              onClick={() => {
                setModelError((v) => !v)
                setCameraError(false)
              }}
              className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[15px]"
            >
              {modelError ? 'Clear model error' : 'Test model error'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsLoading(true)
                setTimeout(() => setIsLoading(false), 1800)
              }}
              className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] text-[15px]"
            >
              <Loader2 size={16} aria-hidden="true" />
              <span>Preview skeleton</span>
            </button>
          </div>
        )}
      </section>

      {/* Required patient footer disclaimer */}
      <footer className="text-center pt-2 pb-4">
        <p className="text-[15px] font-medium" style={{ color: 'var(--text-muted)' }}>
          Prototype for basic communication only. Not for emergencies.
        </p>
      </footer>
    </div>
  )
}
