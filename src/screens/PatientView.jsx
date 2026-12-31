import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Camera,
  CameraOff,
  Hand,
  CheckCircle2,
  Sparkles,
  Play,
  SlidersHorizontal,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  Heart,
  Pencil,
  Save,
} from 'lucide-react'
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import { GestureIcon, HandLandmarkOverlay } from '../components/GestureIcons'
import { CircularProgressRing, ErrorBanner, SkeletonCard } from '../components/StatusComponents'
import { Modal } from '../components/ToastAndModal'
import { PatientImprovementSection } from '../components/PatientWellnessPanel'
import { REQUEST_TYPES } from '../data/mockData'
import { classifyHandPose, drawHandLandmarks } from '../utils/handGestureClassifier'

// CDN assets matching the installed @mediapipe/tasks-vision@1.5.0 package
const MEDIAPIPE_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm'
const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

/**
 * Screen 1: Patient View (Live Hand-Gesture Detector + Multilingual)
 * --------------------------------------------------------------------------
 * Real-time client-side hand tracking using MediaPipe HandLandmarker.
 * Patient shows a hand gesture -> circular progress ring fills during hold ->
 * request is automatically sent to the Caregiver Dashboard queue.
 *
 * BACKEND_HOOK: Replace `classifyHandPose()` inside src/utils/handGestureClassifier.js
 * with your trained Python ML classifier (KNN / SVM / Random Forest) endpoint later.
 */
export function PatientView({
  gestures,
  settings,
  t,
  latestFamilyNote,
  queue = [],
  history = [],
  onSendRequest,
  onOpenCalibration,
  onUpdateGesture,
  onOpenStudio,
}) {
  // 3-state confidence-free patient status: 'idle' | 'holding' | 'sent'
  const [detectionState, setDetectionState] = useState('idle')
  const [holdProgress, setHoldProgress] = useState(0)
  const [activeGesture, setActiveGesture] = useState(null)
  const [sentMessage, setSentMessage] = useState('')
  const [inCooldown, setInCooldown] = useState(false)

  // Live webcam + MediaPipe detector state
  const [cameraMode, setCameraMode] = useState('off') // 'off' | 'loading' | 'live'
  const [cameraErrorMsg, setCameraErrorMsg] = useState('')
  const [cameraError, setCameraError] = useState(false)
  const [modelError, setModelError] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedSimGestureId, setSelectedSimGestureId] = useState('thumb_pinky')
  const [showSimControls, setShowSimControls] = useState(false)
  const [editingGesture, setEditingGesture] = useState(null)

  // Refs for real-time video loop (no re-render jitter)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const landmarkerRef = useRef(null)
  const rafRef = useRef(null)
  const lastVideoTimeRef = useRef(-1)

  // Hold stability tracking refs
  const currentPoseRef = useRef('relaxed_hand')
  const poseStartTimeRef = useRef(0)
  const cooldownUntilRef = useRef(0)
  const sentBannerUntilRef = useRef(0)
  const detectionStateRef = useRef('idle')

  // Keep latest props available inside requestAnimationFrame loop
  const gesturesRef = useRef(gestures)
  const settingsRef = useRef(settings)
  const tRef = useRef(t)
  const onSendRequestRef = useRef(onSendRequest)

  useEffect(() => {
    gesturesRef.current = gestures
  }, [gestures])
  useEffect(() => {
    settingsRef.current = settings
  }, [settings])
  useEffect(() => {
    tRef.current = t
  }, [t])
  useEffect(() => {
    onSendRequestRef.current = onSendRequest
  }, [onSendRequest])

  const holdTimerRef = useRef(null)
  const resetTimerRef = useRef(null)

  const clearSimTimers = () => {
    if (holdTimerRef.current) clearInterval(holdTimerRef.current)
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    holdTimerRef.current = null
    resetTimerRef.current = null
  }

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
    currentPoseRef.current = 'relaxed_hand'
    poseStartTimeRef.current = 0
    detectionStateRef.current = 'idle'
    setCameraMode('off')
    setDetectionState('idle')
    setHoldProgress(0)
    setActiveGesture(null)
    setInCooldown(false)
  }, [])

  // Clean up camera + timers when leaving Patient View
  useEffect(() => {
    return () => {
      clearSimTimers()
      stopCamera()
      if (landmarkerRef.current) {
        try {
          landmarkerRef.current.close()
        } catch {
          // ignore close errors
        }
        landmarkerRef.current = null
      }
    }
  }, [stopCamera])

  const runDetectionLoop = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const landmarker = landmarkerRef.current

    if (!video || !canvas || !landmarker || !streamRef.current) return

    const nowMs = performance.now()
    if (video.readyState >= 2 && video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime

      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth || 640
        canvas.height = video.videoHeight || 480
      }

      let result = null
      try {
        result = landmarker.detectForVideo(video, nowMs)
      } catch {
        result = null
      }

      const ctx = canvas.getContext('2d')
      const landmarks = result?.landmarks?.[0] || null

      // Draw crisp live skeleton overlay
      if (ctx) {
        drawHandLandmarks(ctx, landmarks, canvas.width, canvas.height, detectionStateRef.current)
      }

      // Hold the "Request sent" confirmation visible briefly
      if (nowMs < sentBannerUntilRef.current) {
        rafRef.current = requestAnimationFrame(runDetectionLoop)
        return
      }

      // Respect cooldown pause so holding the same pose won't spam alerts
      if (nowMs < cooldownUntilRef.current) {
        setInCooldown(true)
        if (detectionStateRef.current !== 'idle') {
          detectionStateRef.current = 'idle'
          setDetectionState('idle')
          setHoldProgress(0)
        }
        rafRef.current = requestAnimationFrame(runDetectionLoop)
        return
      } else {
        setInCooldown(false)
      }

      if (!landmarks) {
        currentPoseRef.current = 'relaxed_hand'
        poseStartTimeRef.current = 0
        if (detectionStateRef.current !== 'idle') {
          detectionStateRef.current = 'idle'
          setDetectionState('idle')
          setHoldProgress(0)
          setActiveGesture(null)
        }
      } else {
        const detectedPoseId = classifyHandPose(landmarks)
        const gesture = gesturesRef.current.find((g) => g.id === detectedPoseId)

        if (!gesture || gesture.mappedRequestId === 'neutral') {
          currentPoseRef.current = 'relaxed_hand'
          poseStartTimeRef.current = 0
          if (detectionStateRef.current !== 'idle') {
            detectionStateRef.current = 'idle'
            setDetectionState('idle')
            setHoldProgress(0)
            setActiveGesture(null)
          }
        } else {
          if (currentPoseRef.current !== gesture.id) {
            currentPoseRef.current = gesture.id
            poseStartTimeRef.current = nowMs
            detectionStateRef.current = 'holding'
            setActiveGesture(gesture)
            setDetectionState('holding')
            setHoldProgress(0)
          } else {
            const holdMs = Math.max(800, Math.round(settingsRef.current.holdDurationSec * 1000))
            const elapsed = nowMs - poseStartTimeRef.current
            const pct = Math.min(100, (elapsed / holdMs) * 100)
            setHoldProgress(pct)

            if (pct >= 100) {
              const reqText = tRef.current(`requests.${gesture.mappedRequestId}.text`)
              setSentMessage(reqText)
              detectionStateRef.current = 'sent'
              setDetectionState('sent')
              setActiveGesture(gesture)
              onSendRequestRef.current({
                requestType: gesture.mappedRequestId,
                text: reqText,
                gestureId: gesture.id,
                source: 'Gesture',
              })
              sentBannerUntilRef.current = nowMs + 2800
              cooldownUntilRef.current = nowMs + Math.max(2000, settingsRef.current.cooldownSec * 1000)
              currentPoseRef.current = 'relaxed_hand'
              poseStartTimeRef.current = 0
              setHoldProgress(0)
            }
          }
        }
      }
    }

    rafRef.current = requestAnimationFrame(runDetectionLoop)
  }, [])

  const startLiveCamera = async () => {
    clearSimTimers()
    setCameraError(false)
    setModelError(false)
    setCameraErrorMsg('')
    setCameraMode('loading')

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(true)
      setCameraMode('off')
      return
    }

    try {
      // 1. Request webcam stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      })
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      // 2. Load MediaPipe HandLandmarker model (cached after first load)
      if (!landmarkerRef.current) {
        try {
          const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL)
          landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: HAND_MODEL_URL,
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: Math.max(0.4, settingsRef.current.confidenceThreshold / 100 - 0.15),
            minHandPresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
          })
        } catch {
          // Graceful CPU fallback if GPU WebGL delegate is unavailable
          try {
            const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL)
            landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
              baseOptions: { modelAssetPath: HAND_MODEL_URL },
              runningMode: 'VIDEO',
              numHands: 1,
            })
          } catch {
            stopCamera()
            setModelError(true)
            return
          }
        }
      }

      setCameraMode('live')
      lastVideoTimeRef.current = -1
      rafRef.current = requestAnimationFrame(runDetectionLoop)
    } catch (err) {
      stopCamera()
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCameraErrorMsg(t('patient.cameraPermissionDenied'))
      }
      setCameraError(true)
    }
  }

  const getReqLabel = (id) => t(`requests.${id}.label`)
  const getReqText = (id) => t(`requests.${id}.text`)
  const getGestureName = (g) => g.name || t(`gestures.${g.id}.name`)
  const getGestureHint = (g) => g.hint || t(`gestures.${g.id}.hint`)

  // Simulation helper (works anytime without a webcam)
  const simulateGestureHold = (gestureId) => {
    if (cameraMode === 'live') return
    const gesture = gestures.find((g) => g.id === gestureId) || gestures[0]
    if (!gesture || gesture.mappedRequestId === 'neutral') {
      clearSimTimers()
      setActiveGesture(gesture)
      setDetectionState('idle')
      setHoldProgress(0)
      return
    }
    if (cameraError || modelError) {
      setCameraError(false)
      setModelError(false)
      setCameraErrorMsg('')
    }

    clearSimTimers()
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
        const text = getReqText(gesture.mappedRequestId)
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
        }, 3000)
      }
    }, 45)
  }

  const handleManualPress = (reqType) => {
    clearSimTimers()
    const matchingGesture = gestures.find((g) => g.mappedRequestId === reqType.id)
    const text = getReqText(reqType.id)
    setActiveGesture(matchingGesture || { id: reqType.id, iconKey: reqType.id })
    setSentMessage(text)
    detectionStateRef.current = 'sent'
    setDetectionState('sent')
    sentBannerUntilRef.current = performance.now() + 2600
    onSendRequest({
      requestType: reqType.id,
      text,
      gestureId: matchingGesture?.id || 'manual',
      source: 'Manual',
    })
    if (cameraMode !== 'live') {
      resetTimerRef.current = setTimeout(() => {
        detectionStateRef.current = 'idle'
        setDetectionState('idle')
        setHoldProgress(0)
        setActiveGesture(null)
      }, 2800)
    }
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
            {t('patient.stopLoading')}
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
      {/* Error banners */}
      {cameraError && (
        <div className="space-y-2">
          <ErrorBanner
            type="camera"
            t={t}
            onRetry={startLiveCamera}
            onDismiss={() => {
              setCameraError(false)
              setCameraErrorMsg('')
            }}
          />
          {cameraErrorMsg && (
            <p className="text-[15px] px-2" style={{ color: 'var(--status-overdue-fg)' }}>
              {cameraErrorMsg}
            </p>
          )}
        </div>
      )}
      {modelError && (
        <ErrorBanner
          type="model"
          t={t}
          onRetry={startLiveCamera}
          onDismiss={() => setModelError(false)}
        />
      )}

      {/* Warm reassuring note from family */}
      {latestFamilyNote && (
        <div
          className="rounded-2xl border p-4 flex items-center gap-3.5"
          style={{
            backgroundColor: 'var(--brand-tint)',
            borderColor: 'var(--brand-primary)',
            color: 'var(--text-primary)',
          }}
        >
          <span
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--brand-secondary)' }}
          >
            <Heart size={20} fill="currentColor" aria-hidden="true" />
          </span>
          <p className="text-[17px] leading-snug">
            <strong style={{ color: 'var(--brand-primary)' }}>{t('family.noteBannerLabel')}:</strong>{' '}
            “{latestFamilyNote.text}”{' '}
            <span className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              — {latestFamilyNote.from}
            </span>
          </p>
        </div>
      )}

      {/* Live Camera Preview + 3-State Confidence-Free Status Banner */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch" aria-label={t('patient.title')}>
        {/* Camera stage */}
        <div className="xl:col-span-7 cg-card p-3 sm:p-4 flex flex-col gap-3">
          <div
            className="relative rounded-2xl overflow-hidden flex items-center justify-center min-h-[300px] sm:min-h-[380px]"
            style={{
              backgroundColor: 'var(--camera-bg)',
              color: 'var(--camera-fg)',
            }}
          >
            {/* Mirrored live webcam video */}
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`absolute inset-0 w-full h-full object-cover -scale-x-100 ${
                cameraMode === 'live' ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
              aria-label={t('patient.cameraLive')}
            />

            {/* Mirrored real-time MediaPipe 21-point hand skeleton canvas */}
            <canvas
              ref={canvasRef}
              className={`absolute inset-0 w-full h-full object-cover -scale-x-100 pointer-events-none ${
                cameraMode === 'live' ? 'opacity-100' : 'opacity-0'
              }`}
              aria-hidden="true"
            />

            {/* Top status pill inside camera preview */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <span
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[14px] font-semibold"
                style={{ backgroundColor: 'rgba(4, 34, 24, 0.8)', color: '#ecfdf5' }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: cameraError
                      ? '#ef4444'
                      : cameraMode === 'live'
                        ? detectionState === 'holding'
                          ? '#f59e0b'
                          : '#34d399'
                        : '#94a3b8',
                  }}
                />
                <Camera size={15} aria-hidden="true" />
                <span>
                  {cameraError
                    ? t('patient.cameraOffline')
                    : cameraMode === 'live'
                      ? t('patient.cameraLive')
                      : cameraMode === 'loading'
                        ? t('patient.startingCamera')
                        : t('patient.cameraPlaceholder')}
                </span>
              </span>

              {cameraMode === 'live' && inCooldown && (
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-semibold"
                  style={{ backgroundColor: 'rgba(6, 78, 59, 0.9)', color: '#d1fae5' }}
                >
                  {t('patient.cooldownPause')}
                </span>
              )}
            </div>

            {/* Idle SVG overlay when live camera is off */}
            {cameraMode !== 'live' && (
              <div className="relative z-10 flex flex-col items-center justify-center px-6 pt-14 pb-8 text-center">
                {cameraError ? (
                  <div className="space-y-3 max-w-sm">
                    <AlertCircle size={48} className="mx-auto text-red-400" aria-hidden="true" />
                    <p className="text-[20px] font-semibold">{t('patient.cameraUnavailable')}</p>
                    <p className="text-[16px] opacity-80">{t('patient.useButtonsFallback')}</p>
                  </div>
                ) : cameraMode === 'loading' ? (
                  <div className="space-y-3">
                    <Loader2 size={46} className="mx-auto animate-spin text-emerald-300" aria-hidden="true" />
                    <p className="text-[18px] font-semibold">{t('patient.startingCamera')}</p>
                  </div>
                ) : (
                  <>
                    <HandLandmarkOverlay
                      active={detectionState === 'sent'}
                      detected={detectionState === 'holding' || detectionState === 'sent'}
                      pose={activeGesture?.iconKey || 'assistance'}
                    />
                  </>
                )}
              </div>
            )}

            {/* Live subtle framing hint when hand isn't detected */}
            {cameraMode === 'live' && detectionState === 'idle' && !inCooldown && (
              <p
                className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 text-[15px] font-medium px-4 py-1.5 rounded-full whitespace-nowrap"
                style={{ backgroundColor: 'rgba(4, 34, 24, 0.76)', color: '#d6ede3' }}
              >
                {t('patient.placeHand')}
              </p>
            )}
          </div>

          {/* Single easy-to-use Camera On / Off control bar directly below preview */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-1">
            <span className="text-[15px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              {cameraMode === 'live'
                ? t('patient.cameraLive')
                : cameraMode === 'loading'
                  ? t('patient.startingCamera')
                  : t('patient.detectorTip')}
            </span>

            {cameraMode === 'live' ? (
              <button
                type="button"
                onClick={stopCamera}
                className="cg-btn-secondary inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[48px] text-[16px] shrink-0"
              >
                <CameraOff size={18} aria-hidden="true" />
                <span>{t('patient.stopCamera')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={startLiveCamera}
                disabled={cameraMode === 'loading'}
                className="cg-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[48px] text-[16px] shrink-0"
              >
                {cameraMode === 'loading' ? (
                  <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Camera size={18} aria-hidden="true" />
                )}
                <span>{cameraMode === 'loading' ? t('patient.startingCamera') : t('patient.startCamera')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Card: 3-State Status Banner + 6 Medium Quick Gesture Buttons */}
        <div
          className="xl:col-span-5 cg-card p-5 sm:p-6 flex flex-col justify-between gap-5"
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
          {/* Status area */}
          <div className="flex flex-col items-center justify-center text-center gap-3.5 py-2" role="status" aria-live="polite">
            {detectionState === 'idle' && (
              <>
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--status-neutral-bg)',
                    color: 'var(--status-neutral-fg)',
                    border: '2px solid var(--status-neutral-border)',
                  }}
                >
                  <Hand size={40} strokeWidth={2} aria-hidden="true" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <p
                    className="text-[22px] font-bold leading-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {t('patient.noHand')}
                  </p>
                  <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                    {t('patient.noHandDesc')}
                  </p>
                </div>
              </>
            )}

            {detectionState === 'holding' && (
              <>
                <CircularProgressRing
                  progress={holdProgress}
                  size={104}
                  strokeWidth={9}
                  color="var(--status-pending-border)"
                  trackColor="var(--bg-surface)"
                  label={t('patient.holdSteady')}
                >
                  <div style={{ color: 'var(--status-pending-fg)' }}>
                    <GestureIcon type={activeGesture?.iconKey || 'assistance'} size={42} />
                  </div>
                </CircularProgressRing>
                <div className="space-y-1 max-w-sm">
                  <p
                    className="text-[22px] font-bold leading-tight"
                    style={{ color: 'var(--status-pending-fg)' }}
                  >
                    {t('patient.holdSteady')}
                  </p>
                  <p className="text-[15px] font-medium" style={{ color: 'var(--text-primary)' }}>
                    {activeGesture?.id
                      ? t('patient.seeingGesture', { name: getGestureName(activeGesture) })
                      : t('patient.keepStill')}
                  </p>
                </div>
              </>
            )}

            {detectionState === 'sent' && (
              <>
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center cg-check-pop"
                  style={{ backgroundColor: 'var(--status-ack-border)', color: '#ffffff' }}
                >
                  <CheckCircle2 size={46} strokeWidth={2.4} aria-hidden="true" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <p
                    className="text-[22px] font-bold leading-tight"
                    style={{ color: 'var(--status-ack-fg)' }}
                  >
                    {t('patient.requestSent')}
                  </p>
                  <p className="text-[16px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {sentMessage}
                  </p>
                  <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                    {t('patient.caregiverNotified')}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* 6 Medium Quick Request Buttons right below status */}
          <div className="pt-4 border-t space-y-2.5" style={{ borderColor: 'var(--border-default)' }} aria-labelledby="manual-requests-heading">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="manual-requests-heading" className="text-[15px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('patient.quickButtonsTitle')}
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {manualButtons.map((req) => {
                const isEmergency = req.id === 'emergency'
                const isDiscomfort = req.id === 'discomfort'
                const isComfort = req.id === 'comfort'
                const isAlert = isEmergency || isDiscomfort
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => handleManualPress(req)}
                    className="rounded-xl px-3 py-3 min-h-[82px] flex flex-col items-center justify-center gap-1.5 text-center transition-all hover:opacity-95 active:scale-[0.98]"
                    style={{
                      borderWidth: isEmergency ? '2px' : '1.5px',
                      borderStyle: 'solid',
                      backgroundColor: isEmergency ? 'var(--status-overdue-bg)' : 'var(--bg-subtle)',
                      borderColor: isAlert
                        ? 'var(--status-overdue-border)'
                        : isComfort
                          ? 'var(--status-ack-border)'
                          : 'var(--border-strong)',
                    }}
                  >
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isEmergency
                          ? 'var(--status-overdue-border)'
                          : isDiscomfort
                            ? 'var(--status-overdue-bg)'
                            : isComfort
                              ? 'var(--status-ack-bg)'
                              : 'var(--brand-tint)',
                        color: isEmergency
                          ? '#ffffff'
                          : isDiscomfort
                            ? 'var(--status-overdue-fg)'
                            : isComfort
                              ? 'var(--status-ack-fg)'
                              : 'var(--brand-primary)',
                      }}
                    >
                      <GestureIcon type={req.id} size={26} />
                    </span>
                    <span
                      className="text-[14px] font-bold leading-tight"
                      style={{ color: isEmergency ? 'var(--status-overdue-fg)' : 'var(--text-primary)' }}
                    >
                      {getReqLabel(req.id)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Six Gesture Guide Cards */}
      <section aria-labelledby="gesture-guide-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="gesture-guide-heading" className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
            {t('patient.guideTitle')}
          </h2>
          <p className="text-[16px]" style={{ color: 'var(--text-secondary)' }}>
            {t('patient.guideDesc')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gestures.map((gesture) => {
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
                      {getGestureName(gesture)}
                    </span>
                    <span
                      className="text-[13px] font-semibold px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: isNeutral ? 'var(--status-neutral-bg)' : 'var(--bg-subtle)',
                        color: isNeutral ? 'var(--status-neutral-fg)' : 'var(--text-secondary)',
                      }}
                    >
                      {getReqLabel(gesture.mappedRequestId)}
                    </span>
                  </div>
                  <p className="text-[16px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                    {getGestureHint(gesture)}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Patient Weekly Comfort, Improvement Progress & Recent Care Log */}
      <PatientImprovementSection queue={queue} history={history} t={t} />

      {/* Collapsible Prototype Simulation Bar (fallback when no webcam is present) */}
      <section className="cg-card-subtle overflow-hidden" aria-label={t('patient.simTitle')}>
        <button
          type="button"
          onClick={() => setShowSimControls((s) => !s)}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-[16px] font-semibold min-h-[52px]"
          style={{ color: 'var(--text-secondary)' }}
          aria-expanded={showSimControls}
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal size={18} aria-hidden="true" />
            {t('patient.simTitle')}
          </span>
          {showSimControls ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {showSimControls && (
          <div className="px-5 pb-5 pt-2 border-t flex flex-wrap items-center gap-3" style={{ borderColor: 'var(--border-default)' }}>
            <label className="text-[15px] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="sim-gesture">
              {t('patient.simGestureLabel')}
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
                    {getGestureName(g)} → {getReqLabel(g.mappedRequestId)}
                  </option>
                ))}
            </select>

            <button
              type="button"
              onClick={() => {
                if (cameraMode === 'live') stopCamera()
                simulateGestureHold(selectedSimGestureId)
              }}
              className="cg-btn-primary inline-flex items-center gap-2 px-5 py-2.5 min-h-[48px] text-[16px]"
            >
              <Play size={17} aria-hidden="true" />
              <span>{t('patient.simHoldBtn')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const target =
                  gestures.find((g) => g.id === selectedSimGestureId) || gestures[0]
                if (!target) return
                setEditingGesture({
                  ...target,
                  name: getGestureName(target),
                  hint: getGestureHint(target),
                  requestText: target.requestText || getReqText(target.mappedRequestId),
                })
              }}
              className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] text-[15px]"
            >
              <Pencil size={16} aria-hidden="true" />
              <span>Edit Gesture</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (cameraMode === 'live') stopCamera()
                setCameraError((v) => !v)
                setModelError(false)
                setCameraErrorMsg('')
              }}
              className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[15px]"
            >
              {cameraError ? t('patient.clearCameraError') : t('patient.testCameraError')}
            </button>

            <button
              type="button"
              onClick={() => {
                if (cameraMode === 'live') stopCamera()
                setModelError((v) => !v)
                setCameraError(false)
                setCameraErrorMsg('')
              }}
              className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[15px]"
            >
              {modelError ? t('patient.clearModelError') : t('patient.testModelError')}
            </button>

            <button
              type="button"
              onClick={() => {
                if (cameraMode === 'live') stopCamera()
                setIsLoading(true)
                setTimeout(() => setIsLoading(false), 1800)
              }}
              className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] text-[15px]"
            >
              <Loader2 size={16} aria-hidden="true" />
              <span>{t('patient.previewSkeleton')}</span>
            </button>
          </div>
        )}
      </section>

      {/* Edit Gesture Modal (opened from Prototype Simulation Controls) */}
      <Modal
        open={Boolean(editingGesture)}
        title={editingGesture ? `Edit Gesture: ${editingGesture.name}` : 'Edit Gesture'}
        onClose={() => setEditingGesture(null)}
        footer={
          <>
            {onOpenStudio && (
              <button
                type="button"
                onClick={() => {
                  setEditingGesture(null)
                  onOpenStudio()
                }}
                className="cg-btn-secondary px-3.5 py-2 min-h-[42px] text-[14px] mr-auto"
              >
                Open Gesture Studio
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditingGesture(null)}
              className="cg-btn-secondary px-4 py-2 min-h-[42px] text-[14px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="proto-edit-gesture-form"
              className="cg-btn-primary inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] text-[14px]"
            >
              <Save size={15} aria-hidden="true" />
              <span>Save Gesture</span>
            </button>
          </>
        }
      >
        {editingGesture && (
          <form
            id="proto-edit-gesture-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (!editingGesture.name.trim()) return
              onUpdateGesture?.({
                ...editingGesture,
                name: editingGesture.name.trim(),
                hint: editingGesture.hint.trim(),
                requestText:
                  editingGesture.requestText.trim() ||
                  getReqText(editingGesture.mappedRequestId),
              })
              setEditingGesture(null)
            }}
            className="space-y-4"
          >
            <div className="space-y-1">
              <label
                htmlFor="proto-gest-name"
                className="block text-[13.5px] font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Gesture Name
              </label>
              <input
                id="proto-gest-name"
                type="text"
                required
                value={editingGesture.name}
                onChange={(e) =>
                  setEditingGesture((g) => ({ ...g, name: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="proto-gest-request"
                className="block text-[13.5px] font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Mapped Request
              </label>
              <select
                id="proto-gest-request"
                value={editingGesture.mappedRequestId}
                onChange={(e) => {
                  const nextId = e.target.value
                  setEditingGesture((g) => ({
                    ...g,
                    mappedRequestId: nextId,
                    requestText: getReqText(nextId),
                  }))
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              >
                {REQUEST_TYPES.map((rt) => (
                  <option key={rt.id} value={rt.id}>
                    {rt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="proto-gest-msg"
                className="block text-[13.5px] font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Request Message
              </label>
              <input
                id="proto-gest-msg"
                type="text"
                value={editingGesture.requestText}
                onChange={(e) =>
                  setEditingGesture((g) => ({ ...g, requestText: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="proto-gest-hint"
                className="block text-[13.5px] font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Hint / Guide Text
              </label>
              <input
                id="proto-gest-hint"
                type="text"
                value={editingGesture.hint}
                onChange={(e) =>
                  setEditingGesture((g) => ({ ...g, hint: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <label
              className="inline-flex items-center gap-2.5 text-[14px] font-medium cursor-pointer"
              style={{ color: 'var(--text-primary)' }}
            >
              <input
                type="checkbox"
                checked={Boolean(editingGesture.activeForManual)}
                onChange={(e) =>
                  setEditingGesture((g) => ({ ...g, activeForManual: e.target.checked }))
                }
                className="w-4 h-4 rounded"
              />
              <span>Show as Quick Button on Patient screen</span>
            </label>
          </form>
        )}
      </Modal>

      <footer className="text-center pt-2 pb-4">
        <p className="text-[15px] font-medium" style={{ color: 'var(--text-muted)' }}>
          {t('common.footerDisclaimer')}
        </p>
      </footer>
    </div>
  )
}
