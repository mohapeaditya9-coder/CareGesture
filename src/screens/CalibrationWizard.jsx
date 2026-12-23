import React, { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  Camera,
  Sun,
  Hand,
  ArrowRight,
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  ShieldCheck,
} from 'lucide-react'
import { GestureIcon, HandLandmarkOverlay } from '../components/GestureIcons'
import { CircularProgressRing } from '../components/StatusComponents'

const STEPS = [
  { id: 0, label: 'Welcome & consent', Icon: ShieldCheck },
  { id: 1, label: 'Camera & lighting', Icon: Sun },
  { id: 2, label: 'Record gestures', Icon: Hand },
  { id: 3, label: 'Review & finish', Icon: CheckCircle2 },
]

const RECORD_SECONDS = 10

/**
 * Screen 5: Calibration Wizard (First-time setup for a new patient)
 * --------------------------------------------------------------------------
 * Friendly 4-step stepper with Skip options, 10s countdown ring, and
 * encouraging copy.
 *
 * BACKEND_HOOK: During step 2, capture webcam frames & compute mean
 * brightness for real lighting checks. During step 3, stream MediaPipe hand
 * landmark vectors to POST /api/calibration/{patientId}/samples.
 */
export function CalibrationWizard({ gestures, onComplete, onCancel }) {
  const [step, setStep] = useState(0)
  const [consented, setConsented] = useState(false)
  const [lightingState, setLightingState] = useState('good') // 'good' | 'dim'

  // Recording state for the 6 gestures
  const [gestureIndex, setGestureIndex] = useState(0)
  const [recording, setRecording] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(RECORD_SECONDS)
  const [recordedMap, setRecordedMap] = useState({}) // { [gestureId]: 'recorded' | 'skipped' }

  const intervalRef = useRef(null)
  const currentGesture = gestures[gestureIndex] || gestures[0]

  useEffect(() => {
    if (!recording) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          setRecording(false)
          setRecordedMap((m) => ({ ...m, [currentGesture.id]: 'recorded' }))
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [recording, currentGesture.id])

  const startRecording = () => {
    setSecondsLeft(RECORD_SECONDS)
    setRecording(true)
  }

  const skipCurrentGesture = () => {
    setRecording(false)
    setRecordedMap((m) => ({ ...m, [currentGesture.id]: 'skipped' }))
    if (gestureIndex < gestures.length - 1) {
      setGestureIndex((i) => i + 1)
      setSecondsLeft(RECORD_SECONDS)
    } else {
      setStep(3)
    }
  }

  const goNextGesture = () => {
    setRecording(false)
    if (gestureIndex < gestures.length - 1) {
      setGestureIndex((i) => i + 1)
      setSecondsLeft(RECORD_SECONDS)
    } else {
      setStep(3)
    }
  }

  const recordedCount = Object.values(recordedMap).filter((v) => v === 'recorded').length
  const progressPct = ((RECORD_SECONDS - secondsLeft) / RECORD_SECONDS) * 100
  const currentDone = recordedMap[currentGesture.id] === 'recorded' && !recording

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Calibration Wizard
          </h1>
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            A gentle 2-minute setup to help CareGesture learn your natural hand poses.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[16px]"
        >
          Skip setup for now
        </button>
      </div>

      {/* Stepper */}
      <nav aria-label="Setup steps" className="cg-card p-4 sm:p-5">
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STEPS.map(({ id, label, Icon }) => {
            const isActive = step === id
            const isDone = step > id
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    if (id <= step || (id === 1 && consented)) setStep(id)
                  }}
                  aria-current={isActive ? 'step' : undefined}
                  className="w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-colors"
                  style={{
                    backgroundColor: isActive ? 'var(--brand-tint)' : 'transparent',
                    color: isActive
                      ? 'var(--brand-primary)'
                      : isDone
                        ? 'var(--status-ack-fg)'
                        : 'var(--text-muted)',
                  }}
                >
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold text-[15px] border"
                    style={{
                      backgroundColor: isDone
                        ? 'var(--status-ack-bg)'
                        : isActive
                          ? 'var(--brand-primary)'
                          : 'var(--bg-subtle)',
                      color: isDone
                        ? 'var(--status-ack-fg)'
                        : isActive
                          ? 'var(--brand-primary-fg)'
                          : 'var(--text-secondary)',
                      borderColor: isDone
                        ? 'var(--status-ack-border)'
                        : isActive
                          ? 'var(--brand-primary)'
                          : 'var(--border-default)',
                    }}
                  >
                    {isDone ? <CheckCircle2 size={18} /> : <Icon size={17} />}
                  </span>
                  <span className="text-[14px] sm:text-[15px] font-semibold leading-tight">
                    {label}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      {/* Step 0: Welcome & Consent */}
      {step === 0 && (
        <section className="cg-card p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <h2 className="text-[26px] font-bold" style={{ color: 'var(--text-primary)' }}>
              Welcome! Let&apos;s take this slowly.
            </h2>
            <p className="text-[18px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              CareGesture helps you share everyday needs—like water, comfort, or a bit of help—using simple hand poses. There are no wrong answers, and you can pause or skip any step whenever you like.
            </p>
          </div>

          <div
            className="cg-card-subtle p-5 space-y-3"
            style={{ borderColor: 'var(--border-default)' }}
          >
            <p className="text-[17px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              What happens during setup:
            </p>
            <ul className="space-y-2 text-[17px] list-disc pl-5" style={{ color: 'var(--text-secondary)' }}>
              <li>We check that the camera can see your hand comfortably in good lighting.</li>
              <li>You record each of the six hand poses for about 10 seconds (or skip any pose).</li>
              <li>In the real app, only hand positions are saved locally—never video recordings.</li>
            </ul>
          </div>

          <label className="flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer" style={{ borderColor: consented ? 'var(--brand-primary)' : 'var(--border-default)', backgroundColor: consented ? 'var(--brand-tint)' : 'var(--bg-surface)' }}>
            <input
              type="checkbox"
              checked={consented}
              onChange={(e) => setConsented(e.target.checked)}
              className="w-6 h-6 mt-0.5 shrink-0 accent-[var(--brand-primary)]"
            />
            <span className="text-[17px]" style={{ color: 'var(--text-primary)' }}>
              I understand this is a communication prototype for basic needs only (not emergencies) and I am happy to continue with camera setup.
            </span>
          </label>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="cg-btn-secondary px-5 py-3 min-h-[52px] text-[17px]"
            >
              Go straight to Patient View
            </button>
            <button
              type="button"
              disabled={!consented}
              onClick={() => setStep(1)}
              className="cg-btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[52px] text-[17px]"
            >
              <span>Continue</span>
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Step 1: Camera & Lighting Check */}
      {step === 1 && (
        <section className="cg-card p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-[26px] font-bold" style={{ color: 'var(--text-primary)' }}>
              Camera &amp; lighting check
            </h2>
            <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
              Make sure your hand is clearly visible and softly lit from the front.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Mock preview frame */}
            <div
              className="md:col-span-7 rounded-2xl p-6 min-h-[260px] flex flex-col items-center justify-center relative"
              style={{
                backgroundColor: lightingState === 'dim' ? '#070f12' : 'var(--camera-bg)',
                color: '#edf5f7',
              }}
            >
              <span
                className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[14px] font-semibold"
                style={{
                  backgroundColor:
                    lightingState === 'good' ? 'rgba(37, 150, 89, 0.25)' : 'rgba(217, 138, 11, 0.3)',
                  color: lightingState === 'good' ? '#7ce6aa' : '#fcd277',
                }}
              >
                <Camera size={15} aria-hidden="true" />
                {lightingState === 'good' ? 'Lighting looks great' : 'Lighting looks dim'}
              </span>
              <div style={{ opacity: lightingState === 'dim' ? 0.38 : 1 }}>
                <HandLandmarkOverlay detected={lightingState === 'good'} pose="assistance" />
              </div>
              <button
                type="button"
                onClick={() => setLightingState((s) => (s === 'good' ? 'dim' : 'good'))}
                className="mt-2 px-3.5 py-1.5 rounded-full text-[13px] font-semibold"
                style={{ backgroundColor: 'rgba(255,255,255,0.12)', color: '#edf5f7' }}
              >
                Preview: toggle {lightingState === 'good' ? 'poor lighting' : 'good lighting'}
              </button>
            </div>

            {/* Friendly lighting tips */}
            <div className="md:col-span-5 space-y-4">
              <div className="cg-card-subtle p-5 space-y-3">
                <p className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                  Tips for easy detection
                </p>
                <ul className="space-y-2.5 text-[16px]" style={{ color: 'var(--text-secondary)' }}>
                  <li>• Keep a soft lamp or window light facing your hand.</li>
                  <li>• Avoid a bright window directly behind you.</li>
                  <li>• Rest your elbow comfortably on a pillow or armrest.</li>
                  <li>• Plain bedsheets or walls help your hand stand out.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="cg-btn-secondary inline-flex items-center gap-2 px-5 py-3 min-h-[52px] text-[17px]"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="cg-btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[52px] text-[17px]"
            >
              <span>Start recording gestures</span>
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Step 2: Record Each Gesture (~10s Countdown Ring) */}
      {step === 2 && (
        <section className="cg-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[15px] font-semibold" style={{ color: 'var(--brand-primary)' }}>
                Gesture {gestureIndex + 1} of {gestures.length}
              </p>
              <h2 className="text-[26px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {currentGesture.name}
              </h2>
              <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
                {currentGesture.hint}
              </p>
            </div>

            <span
              className="px-3.5 py-1.5 rounded-full text-[15px] font-semibold"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
            >
              {recordedCount} recorded so far
            </span>
          </div>

          {/* Progress strip */}
          <div className="flex gap-2" aria-hidden="true">
            {gestures.map((g, i) => {
              const status = recordedMap[g.id]
              return (
                <div
                  key={g.id}
                  className="h-2.5 flex-1 rounded-full transition-colors"
                  style={{
                    backgroundColor:
                      status === 'recorded'
                        ? 'var(--status-ack-border)'
                        : i === gestureIndex
                          ? 'var(--brand-primary)'
                          : status === 'skipped'
                            ? 'var(--status-pending-border)'
                            : 'var(--border-default)',
                  }}
                />
              )
            })}
          </div>

          {/* Countdown Ring Stage */}
          <div
            className="cg-card-subtle p-6 sm:p-10 flex flex-col sm:flex-row items-center justify-center gap-8 text-center sm:text-left"
          >
            <CircularProgressRing
              progress={currentDone ? 100 : progressPct}
              size={156}
              strokeWidth={12}
              color={currentDone ? 'var(--status-ack-border)' : 'var(--brand-primary)'}
              trackColor="var(--bg-surface)"
              label={`Recording countdown: ${secondsLeft} seconds remaining`}
            >
              {currentDone ? (
                <CheckCircle2
                  size={56}
                  className="cg-check-pop"
                  style={{ color: 'var(--status-ack-fg)' }}
                  aria-hidden="true"
                />
              ) : (
                <div className="flex flex-col items-center">
                  <span
                    className="text-[40px] font-bold leading-none tabular-nums"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {secondsLeft}
                  </span>
                  <span className="text-[14px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    sec
                  </span>
                </div>
              )}
            </CircularProgressRing>

            <div className="space-y-4 max-w-md">
              <div className="flex items-center justify-center sm:justify-start gap-3">
                <span
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
                >
                  <GestureIcon type={currentGesture.iconKey} size={32} />
                </span>
                <p className="text-[19px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {currentDone
                    ? 'Great job! Pose captured.'
                    : recording
                      ? 'Hold comfortably—you are doing wonderfully.'
                      : 'Take a breath, then tap Start when ready.'}
                </p>
              </div>

              <div className="flex flex-wrap justify-center sm:justify-start gap-3">
                {!recording && !currentDone && (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="cg-btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[54px] text-[17px]"
                  >
                    <Play size={18} aria-hidden="true" />
                    <span>Start 10s recording</span>
                  </button>
                )}

                {recording && (
                  <button
                    type="button"
                    onClick={() => setRecording(false)}
                    className="cg-btn-secondary inline-flex items-center gap-2 px-5 py-3 min-h-[54px] text-[17px]"
                  >
                    <Pause size={18} aria-hidden="true" />
                    <span>Pause</span>
                  </button>
                )}

                {currentDone && (
                  <>
                    <button
                      type="button"
                      onClick={goNextGesture}
                      className="cg-btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[54px] text-[17px]"
                    >
                      <span>{gestureIndex === gestures.length - 1 ? 'Review summary' : 'Next gesture'}</span>
                      <ArrowRight size={19} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={startRecording}
                      className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-3 min-h-[54px] text-[16px]"
                    >
                      <RotateCcw size={17} aria-hidden="true" />
                      <span>Re-record</span>
                    </button>
                  </>
                )}

                {!currentDone && (
                  <button
                    type="button"
                    onClick={skipCurrentGesture}
                    className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-3 min-h-[54px] text-[16px]"
                  >
                    <SkipForward size={17} aria-hidden="true" />
                    <span>Skip this pose</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setRecording(false)
                setStep(1)
              }}
              className="cg-btn-secondary inline-flex items-center gap-2 px-5 py-3 min-h-[52px] text-[17px]"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRecording(false)
                setStep(3)
              }}
              className="px-4 py-3 min-h-[52px] font-semibold underline text-[16px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              Skip remaining &amp; review
            </button>
          </div>
        </section>
      )}

      {/* Step 3: Review & Finish */}
      {step === 3 && (
        <section className="cg-card p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-[26px] font-bold" style={{ color: 'var(--text-primary)' }}>
              You&apos;re all set!
            </h2>
            <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
              Review the poses below. Any skipped gestures can still be calibrated later, and the manual buttons always work.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gestures.map((g, i) => {
              const status = recordedMap[g.id] || 'skipped'
              const isRecorded = status === 'recorded'
              return (
                <div
                  key={g.id}
                  className="p-4 rounded-2xl border flex items-center gap-3.5"
                  style={{
                    backgroundColor: isRecorded ? 'var(--status-ack-bg)' : 'var(--bg-subtle)',
                    borderColor: isRecorded ? 'var(--status-ack-border)' : 'var(--border-default)',
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: isRecorded ? 'var(--status-ack-fg)' : 'var(--text-muted)',
                    }}
                  >
                    <GestureIcon type={g.iconKey} size={28} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[17px] font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {g.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setGestureIndex(i)
                        setSecondsLeft(RECORD_SECONDS)
                        setStep(2)
                      }}
                      className="text-[14px] font-semibold underline"
                      style={{ color: isRecorded ? 'var(--status-ack-fg)' : 'var(--brand-primary)' }}
                    >
                      {isRecorded ? 'Recorded • Redo' : 'Skipped • Record'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="cg-btn-secondary inline-flex items-center gap-2 px-5 py-3 min-h-[52px] text-[17px]"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back to gestures</span>
            </button>

            <button
              type="button"
              onClick={() => onComplete(recordedCount)}
              className="cg-btn-primary inline-flex items-center gap-2 px-7 py-3 min-h-[54px] text-[18px]"
            >
              <CheckCircle2 size={20} aria-hidden="true" />
              <span>Finish &amp; open Patient View</span>
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
