/**
 * CareGesture Real-Time Hand Gesture Classifier (Client-Side)
 * --------------------------------------------------------------------------
 * Uses MediaPipe HandLandmarker's 21 3D hand landmarks to classify the six
 * CareGesture poses in real time directly in the browser (no backend needed).
 *
 * BACKEND_HOOK: Replace `classifyHandPose(landmarks)` with a POST call to your
 * trained Python ML model (KNN / SVM / Random Forest) if you want server-side
 * classification later.
 */

// Standard MediaPipe 21-point hand skeleton connections
export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16],// Ring
  [0, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [5, 9], [9, 13], [13, 17],            // Palm knuckles
]

function dist2D(a, b) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.hypot(dx, dy)
}

/**
 * Determine if a finger (index, middle, ring, pinky) is extended using wrist-
 * relative distances (rotation-tolerant for tired or tilted patient hands).
 */
function isFingerExtended(lm, tipIdx, pipIdx, mcpIdx) {
  const wrist = lm[0]
  const tipToWrist = dist2D(lm[tipIdx], wrist)
  const pipToWrist = dist2D(lm[pipIdx], wrist)
  const mcpToWrist = dist2D(lm[mcpIdx], wrist)
  return tipToWrist > pipToWrist * 1.09 && tipToWrist > mcpToWrist * 1.22
}

/**
 * Determine if a finger is curled gently into the palm.
 */
function isFingerCurled(lm, tipIdx, pipIdx) {
  const wrist = lm[0]
  return dist2D(lm[tipIdx], wrist) < dist2D(lm[pipIdx], wrist) * 1.08
}

/**
 * Classify 21 MediaPipe hand landmarks into one of the 6 CareGesture IDs:
 *  - 'open_palm'    -> Assistance
 *  - 'thumb_pinky'  -> Water
 *  - 'bunched_tips' -> Food
 *  - 'thumbs_up'    -> Comfort
 *  - 'closed_fist'  -> Discomfort
 *  - 'two_fingers'  -> Emergency (prototype urgent alert)
 *  - 'relaxed_hand' -> Neutral / idle (sends no request)
 */
export function classifyHandPose(lm) {
  if (!lm || lm.length < 21) return 'relaxed_hand'

  const wrist = lm[0]
  const thumbCmc = lm[1]
  const thumbMcp = lm[2]
  const thumbIp = lm[3]
  const thumbTip = lm[4]
  const indexMcp = lm[5]
  const indexTip = lm[8]
  const middleMcp = lm[9]
  const middleTip = lm[12]
  const ringTip = lm[16]
  const pinkyMcp = lm[17]
  const pinkyTip = lm[20]

  // Palm scale reference so thresholds work at different camera distances
  const palmSize = Math.max(0.08, dist2D(wrist, middleMcp))

  const indexExt = isFingerExtended(lm, 8, 6, 5)
  const middleExt = isFingerExtended(lm, 12, 10, 9)
  const ringExt = isFingerExtended(lm, 16, 14, 13)
  const pinkyExt = isFingerExtended(lm, 20, 18, 17)

  const indexCurled = isFingerCurled(lm, 8, 6)
  const middleCurled = isFingerCurled(lm, 12, 10)
  const ringCurled = isFingerCurled(lm, 16, 14)
  const pinkyCurled = isFingerCurled(lm, 20, 18)

  // Thumb extended outward from palm center
  const palmCenter = {
    x: (indexMcp.x + pinkyMcp.x) / 2,
    y: (indexMcp.y + pinkyMcp.y) / 2,
  }
  const thumbDist = dist2D(thumbTip, indexMcp) / palmSize
  const thumbExtended =
    dist2D(thumbTip, palmCenter) > dist2D(thumbMcp, palmCenter) * 1.15 &&
    thumbDist > 0.48

  // 1. BUNCHED FINGERTIPS (Food): all fingertips pinched close to thumb tip
  const avgTipToThumb =
    (dist2D(indexTip, thumbTip) +
      dist2D(middleTip, thumbTip) +
      dist2D(ringTip, thumbTip) +
      dist2D(pinkyTip, thumbTip)) /
    (4 * palmSize)
  const fingerClusterSpread =
    (dist2D(indexTip, middleTip) +
      dist2D(middleTip, ringTip) +
      dist2D(ringTip, pinkyTip)) /
    (3 * palmSize)

  if (avgTipToThumb < 0.56 && fingerClusterSpread < 0.36 && dist2D(thumbTip, wrist) > palmSize * 0.8) {
    return 'bunched_tips'
  }

  // 2. THUMB & LITTLE FINGER (Water): shaka / cup gesture
  if (thumbExtended && pinkyExt && !indexExt && !middleExt && !ringExt) {
    return 'thumb_pinky'
  }

  // 2b. TWO FINGERS / V-SIGN (Emergency - prototype urgent alert):
  // index & middle clearly extended while ring & pinky are curled
  if (indexExt && middleExt && ringCurled && pinkyCurled) {
    return 'two_fingers'
  }

  // 3. THUMBS-UP (Comfort): thumb pointing up while 4 fingers are curled
  const thumbPointingUp =
    thumbTip.y < thumbIp.y &&
    thumbIp.y < thumbMcp.y &&
    thumbTip.y < indexMcp.y - palmSize * 0.12 &&
    thumbTip.y < thumbCmc.y - palmSize * 0.3

  if (thumbPointingUp && indexCurled && middleCurled && ringCurled && pinkyCurled) {
    return 'thumbs_up'
  }

  // 4. OPEN PALM (Assistance): all 4 fingers extended clearly
  if (indexExt && middleExt && ringExt && pinkyExt) {
    return 'open_palm'
  }

  // 5. CLOSED FIST (Discomfort): all 4 fingers curled and thumb NOT pointing up
  if (indexCurled && middleCurled && ringCurled && pinkyCurled && !thumbPointingUp) {
    return 'closed_fist'
  }

  // 6. Default calm resting state (prevents accidental triggers)
  return 'relaxed_hand'
}

/**
 * Draw crisp emerald-green 21-point hand skeleton onto the overlay canvas.
 */
export function drawHandLandmarks(ctx, landmarks, width, height, state = 'idle') {
  ctx.clearRect(0, 0, width, height)
  if (!landmarks || landmarks.length < 21) return

  const strokeColor =
    state === 'sent'
      ? '#34d399'
      : state === 'holding'
        ? '#fbbf24'
        : '#10b981'

  const jointColor =
    state === 'sent'
      ? '#a7f3d0'
      : state === 'holding'
        ? '#fde68a'
        : '#d1fae5'

  ctx.save()
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = strokeColor

  for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
    const a = landmarks[startIdx]
    const b = landmarks[endIdx]
    ctx.beginPath()
    ctx.moveTo(a.x * width, a.y * height)
    ctx.lineTo(b.x * width, b.y * height)
    ctx.stroke()
  }

  ctx.fillStyle = jointColor
  for (let i = 0; i < landmarks.length; i++) {
    const p = landmarks[i]
    const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20
    ctx.beginPath()
    ctx.arc(p.x * width, p.y * height, isTip ? 5.5 : 3.8, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}
