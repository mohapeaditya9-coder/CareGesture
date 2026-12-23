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

const RECORD_SECONDS = 10

/**
 * Screen 5: Calibration Wizard (Multilingual)
 * BACKEND_HOOK: During step 2 compute brightness from webcam frames;
 * during step 3 POST MediaPipe hand landmarks to /api/calibration/{id}/samples.
 */
export function CalibrationWizard({ gestures, t, onComplete, onCancel }) {
  const [step, setStep] = useState(0)
  const [consented, setConsented] = useState(false)
  const [lightingState, setLightingState] = useState('good')

  const [gestureIndex, setGestureIndex] = useState(0)
  const [recording, setRecording] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(RECORD_SECONDS)
  const [recordedMap, setRecordedMap] = useState({})

  const intervalRef = useRef(null)
  const currentGesture = gestures[gestureIndex] || gestures[0]

  const steps = [
    { id: 0, label: t('calibration.stepWelcome'), Icon: ShieldCheck },
    { id: 1, label: t('calibration.stepLighting'), Icon: Sun },
    { id: 2, label: t('calibration.stepRecord'), Icon: Hand },
    { id: 3, label: t('calibration.stepReview'), Icon: CheckCircle2 },
  ]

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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {t('calibration.title')}
          </h1>
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            {t('calibration.subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[16px]"
        >
          {t('calibration.skipSetup')}
        </button>
      </div>

      <nav aria-label={t('calibration.title')} className="cg-card p-4 sm:p-5">
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {steps.map(({ id, label, Icon }) => {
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

      {step === 0 && (
        <section className="cg-card p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <h2 className="text-[26px] font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('calibration.welcomeTitle')}
            </h2>
            <p className="text-[18px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {t('calibration.welcomeBody')}
            </p>
          </div>

          <div className="cg-card-subtle p-5 space-y-3" style={{ borderColor: 'var(--border-default)' }}>
            <p className="text-[17px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t('calibration.whatHappens')}
            </p>
            <ul className="space-y-2 text-[17px] list-disc pl-5" style={{ color: 'var(--text-secondary)' }}>
              <li>{t('calibration.bullet1')}</li>
              <li>{t('calibration.bullet2')}</li>
              <li>{t('calibration.bullet3')}</li>
            </ul>
          </div>

          <label
            className="flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer"
            style={{
              borderColor: consented ? 'var(--brand-primary)' : 'var(--border-default)',
              backgroundColor: consented ? 'var(--brand-tint)' : 'var(--bg-surface)',
            }}
          >
            <input
              type="checkbox"
              checked={consented}
              onChange={(e) => setConsented(e.target.checked)}
              className="w-6 h-6 mt-0.5 shrink-0 accent-[var(--brand-primary)]"
            />
            <span className="text-[17px]" style={{ color: 'var(--text-primary)' }}>
              {t('calibration.consentText')}
            </span>
          </label>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <button type="button" onClick={onCancel} className="cg-btn-secondary px-5 py-3 min-h-[52px] text-[17px]">
              {t('calibration.goPatient')}
            </button>
            <button
              type="button"
              disabled={!consented}
              onClick={() => setStep(1)}
              className="cg-btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[52px] text-[17px]"
            >
              <span>{t('common.continue')}</span>
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="cg-card p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-[26px] font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('calibration.lightingTitle')}
            </h2>
            <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
              {t('calibration.lightingSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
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
                {lightingState === 'good' ? t('calibration.lightingGood') : t('calibration.lightingDim')}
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
                {t('calibration.toggleLighting')}
              </button>
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="cg-card-subtle p-5 space-y-3">
                <p className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t('calibration.tipsTitle')}
                </p>
                <ul className="space-y-2.5 text-[16px]" style={{ color: 'var(--text-secondary)' }}>
                  <li>• {t('calibration.tip1')}</li>
                  <li>• {t('calibration.tip2')}</li>
                  <li>• {t('calibration.tip3')}</li>
                  <li>• {t('calibration.tip4')}</li>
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
              <span>{t('common.back')}</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="cg-btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[52px] text-[17px]"
            >
              <span>{t('calibration.startRecordingBtn')}</span>
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="cg-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[15px] font-semibold" style={{ color: 'var(--brand-primary)' }}>
                {t('calibration.gestureCounter', { current: gestureIndex + 1, total: gestures.length })}
              </p>
              <h2 className="text-[26px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {t(`gestures.${currentGesture.id}.name`)}
              </h2>
              <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
                {t(`gestures.${currentGesture.id}.hint`)}
              </p>
            </div>

            <span
              className="px-3.5 py-1.5 rounded-full text-[15px] font-semibold"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
            >
              {t('calibration.recordedSoFar', { count: recordedCount })}
            </span>
          </div>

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

          <div className="cg-card-subtle p-6 sm:p-10 flex flex-col sm:flex-row items-center justify-center gap-8 text-center sm:text-left">
            <CircularProgressRing
              progress={currentDone ? 100 : progressPct}
              size={156}
              strokeWidth={12}
              color={currentDone ? 'var(--status-ack-border)' : 'var(--brand-primary)'}
              trackColor="var(--bg-surface)"
              label={`${secondsLeft}s`}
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
                  <span className="text-[40px] font-bold leading-none tabular-nums" style={{ color: 'var(--text-primary)' }}>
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
                    ? t('calibration.poseCaptured')
                    : recording
                      ? t('calibration.poseHolding')
                      : t('calibration.poseReady')}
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
                    <span>{t('calibration.start10s')}</span>
                  </button>
                )}

                {recording && (
                  <button
                    type="button"
                    onClick={() => setRecording(false)}
                    className="cg-btn-secondary inline-flex items-center gap-2 px-5 py-3 min-h-[54px] text-[17px]"
                  >
                    <Pause size={18} aria-hidden="true" />
                    <span>{t('calibration.pause')}</span>
                  </button>
                )}

                {currentDone && (
                  <>
                    <button
                      type="button"
                      onClick={goNextGesture}
                      className="cg-btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[54px] text-[17px]"
                    >
                      <span>
                        {gestureIndex === gestures.length - 1
                          ? t('calibration.reviewSummary')
                          : t('calibration.nextGesture')}
                      </span>
                      <ArrowRight size={19} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={startRecording}
                      className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-3 min-h-[54px] text-[16px]"
                    >
                      <RotateCcw size={17} aria-hidden="true" />
                      <span>{t('calibration.rerecord')}</span>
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
                    <span>{t('calibration.skipPose')}</span>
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
              <span>{t('common.back')}</span>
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
              {t('calibration.skipRemaining')}
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="cg-card p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-[26px] font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('calibration.allSetTitle')}
            </h2>
            <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
              {t('calibration.allSetDesc')}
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
                      {t(`gestures.${g.id}.name`)}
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
                      {isRecorded ? t('calibration.recordedRedo') : t('calibration.skippedRecord')}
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
              <span>{t('calibration.backGestures')}</span>
            </button>

            <button
              type="button"
              onClick={() => onComplete(recordedCount)}
              className="cg-btn-primary inline-flex items-center gap-2 px-7 py-3 min-h-[54px] text-[18px]"
            >
              <CheckCircle2 size={20} aria-hidden="true" />
              <span>{t('calibration.finishBtn')}</span>
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
