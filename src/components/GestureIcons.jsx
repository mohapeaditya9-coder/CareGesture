import React from 'react'

/**
 * Six bespoke minimalist line icons (2px stroke) for CareGesture hand poses:
 *  - assistance: Open palm
 *  - water: Thumb & little finger extended
 *  - food: Bunched fingertips
 *  - comfort: Thumbs-up
 *  - discomfort: Closed fist
 *  - neutral: Relaxed resting hand
 */
export function GestureIcon({ type, size = 32, className = '', label }) {
  const svgProps = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.3,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }),
  }

  switch (type) {
    // Open palm
    case 'assistance':
      return (
        <svg {...svgProps}>
          <path d="M16 25V12a2.5 2.5 0 0 1 5 0v10" />
          <path d="M21 22V8.5a2.5 2.5 0 0 1 5 0V22" />
          <path d="M26 22V10.5a2.5 2.5 0 0 1 5 0V24" />
          <path d="M31 23v-7.5a2.5 2.5 0 0 1 5 0V28c0 7.5-5.2 13-12 13s-11.5-4.4-13-10.5l-2.3-8.3a2.6 2.6 0 0 1 4.9-1.8L16 26" />
        </svg>
      )

    // Thumb and little finger (drink / water gesture)
    case 'water':
      return (
        <svg {...svgProps}>
          {/* Thumb out left */}
          <path d="M16 27l-6.5-5.2a2.6 2.6 0 0 1 3.3-4l5.2 4" />
          {/* Three folded middle fingers */}
          <rect x="18" y="21" width="5" height="8" rx="2.5" />
          <rect x="23" y="20" width="5" height="9" rx="2.5" />
          <rect x="28" y="21" width="5" height="8" rx="2.5" />
          {/* Little finger out up-right */}
          <path d="M33 25l4.2-10.2a2.4 2.4 0 0 1 4.4 1.8L37 30c-1.8 6.5-6.6 11-13 11-5.6 0-9.6-3.4-11.2-8.2" />
        </svg>
      )

    // Bunched fingertips (hand to mouth / food)
    case 'food':
      return (
        <svg {...svgProps}>
          <path d="M24 9c-2 0-3.5 1.8-3.5 4l.5 7" />
          <path d="M18.5 13c-1.8.8-2.4 3-1.4 5l3 6.5" />
          <path d="M29.5 13c1.8.8 2.4 3 1.4 5l-2.5 5.5" />
          <path d="M15.5 22c-1 2.2-.8 5.2.6 8.2C18 34.4 20.6 38 24.5 38s7.2-3.4 8.6-8c1.2-3.8.6-7.6-1.2-10.5" />
          <path d="M19 19.5c2 2.2 8 2.2 10 0" />
          <circle cx="24" cy="11.5" r="2.2" fill="currentColor" stroke="none" opacity="0.28" />
        </svg>
      )

    // Thumbs-up (comfort)
    case 'comfort':
      return (
        <svg {...svgProps}>
          <path d="M16 22H10a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h6V22z" />
          <path d="M16 22l5.6-11.8A3 3 0 0 1 24.3 8.5c1.8 0 3.2 1.5 3.1 3.3L26.7 19h9.1a3.2 3.2 0 0 1 3.1 3.8l-2 11.2A5.5 5.5 0 0 1 31.5 39H16" />
          <path d="M29 25h6" opacity="0.55" />
          <path d="M28.5 30.5h5.5" opacity="0.55" />
        </svg>
      )

    // Closed fist (discomfort)
    case 'discomfort':
      return (
        <svg {...svgProps}>
          <rect x="13" y="15" width="6" height="12" rx="3" />
          <rect x="19" y="13" width="6" height="13" rx="3" />
          <rect x="25" y="13.5" width="6" height="12.5" rx="3" />
          <rect x="31" y="16" width="5.5" height="11" rx="2.75" />
          <path d="M13 24c0 9 4.5 15 12 15s11.5-5.2 11.5-12.5" />
          <path d="M14.5 26.5h13a3 3 0 0 1 0 6h-5" />
        </svg>
      )

    // Two fingers / V-sign (emergency prototype alert)
    case 'emergency':
      return (
        <svg {...svgProps}>
          {/* Index finger raised left */}
          <path d="M20 25l-4.5-15a2.6 2.6 0 0 1 5-1.4L24.5 22" />
          {/* Middle finger raised right */}
          <path d="M24.5 22l3.8-13.5a2.6 2.6 0 0 1 5 1.4L29 25" />
          {/* Folded ring & pinky */}
          <rect x="28" y="24" width="5" height="8" rx="2.5" />
          <rect x="33" y="25" width="4.8" height="7" rx="2.4" />
          {/* Palm & folded thumb */}
          <path d="M16 25c0 8.5 4.8 14.5 11.8 14.5 6.4 0 10.2-4.8 10.2-11" />
          <path d="M15.5 26.5h11a2.6 2.6 0 0 1 0 5.2h-4.5" />
        </svg>
      )

    // Relaxed neutral hand
    case 'neutral':
    default:
      return (
        <svg {...svgProps}>
          <path d="M15 26c0-5 1.5-10 3.5-11s3 2 3 5" />
          <path d="M21.5 22c.4-6 1.8-11 3.8-11s2.6 3.5 2.4 9.5" />
          <path d="M27.7 22c.8-5.5 2.2-9 4-8.5s1.8 4.2 1 10" />
          <path d="M32.7 24c1.2-3.8 2.6-5.5 4-4.8 1.5.8.7 5-.4 9.2-1.8 6.8-6 11-12.2 11-6.5 0-11.2-4.6-12.2-11.2-.5-3.2.2-6 2-6.2 1.2-.1 2 1.2 2.6 3" />
        </svg>
      )
  }
}

/**
 * Hand-landmark overlay placeholder SVG for the live camera preview.
 * BACKEND_HOOK: Replace this SVG with MediaPipe Hands landmarks drawn on a
 * <canvas> over your webcam/Streamlit WebRTC video stream.
 */
export function HandLandmarkOverlay({ active = false, detected = false, pose = 'assistance' }) {
  const strokeColor = active
    ? 'var(--brand-primary)'
    : detected
      ? 'rgba(122, 224, 234, 0.85)'
      : 'rgba(200, 224, 230, 0.25)'

  const jointColor = active ? '#6ee7b7' : detected ? '#7ae0ea' : 'rgba(200, 224, 230, 0.28)'

  // Pose-inspired landmark coordinates in a 320x260 viewBox
  const poses = {
    assistance: {
      wrist: [160, 222],
      fingers: [
        [[134, 198], [108, 174], [90, 148], [78, 124]], // thumb
        [[138, 148], [130, 108], [125, 76], [122, 48]], // index
        [[160, 142], [160, 96], [160, 62], [160, 34]], // middle
        [[182, 148], [190, 106], [196, 74], [200, 48]], // ring
        [[202, 162], [216, 128], [228, 102], [238, 78]], // pinky
      ],
    },
    water: {
      wrist: [160, 222],
      fingers: [
        [[132, 196], [104, 168], [80, 144], [62, 122]],
        [[140, 154], [140, 170], [144, 182], [148, 186]],
        [[160, 150], [160, 168], [162, 182], [164, 186]],
        [[180, 154], [180, 170], [178, 182], [176, 186]],
        [[200, 158], [216, 122], [228, 92], [240, 64]],
      ],
    },
    food: {
      wrist: [160, 224],
      fingers: [
        [[134, 194], [130, 158], [144, 122], [156, 98]],
        [[142, 152], [144, 118], [150, 96], [158, 92]],
        [[160, 146], [160, 112], [160, 92], [160, 90]],
        [[178, 152], [176, 118], [170, 96], [163, 92]],
        [[194, 164], [188, 134], [178, 108], [166, 96]],
      ],
    },
    comfort: {
      wrist: [152, 220],
      fingers: [
        [[148, 176], [148, 136], [148, 96], [148, 60]],
        [[174, 160], [198, 164], [202, 180], [182, 184]],
        [[176, 178], [202, 180], [204, 196], [182, 200]],
        [[174, 196], [196, 198], [198, 212], [180, 214]],
        [[170, 210], [188, 212], [190, 222], [174, 224]],
      ],
    },
    discomfort: {
      wrist: [160, 224],
      fingers: [
        [[132, 192], [142, 172], [162, 168], [178, 176]],
        [[136, 156], [136, 136], [140, 158], [144, 176]],
        [[156, 150], [156, 130], [158, 156], [160, 174]],
        [[176, 152], [176, 132], [176, 158], [176, 174]],
        [[196, 162], [198, 144], [194, 164], [190, 178]],
      ],
    },
    emergency: {
      wrist: [160, 224],
      fingers: [
        [[134, 196], [144, 178], [162, 174], [176, 180]],
        [[142, 152], [128, 108], [116, 72], [108, 44]],
        [[164, 148], [176, 102], [186, 66], [194, 38]],
        [[184, 158], [188, 174], [184, 188], [178, 190]],
        [[202, 170], [204, 184], [198, 196], [192, 196]],
      ],
    },
    neutral: {
      wrist: [160, 224],
      fingers: [
        [[134, 196], [116, 174], [108, 152], [108, 134]],
        [[140, 154], [136, 122], [138, 102], [144, 90]],
        [[160, 148], [160, 114], [162, 92], [166, 80]],
        [[180, 154], [182, 122], [184, 102], [186, 92]],
        [[198, 168], [204, 142], [206, 126], [206, 116]],
      ],
    },
  }

  const p = poses[pose] || poses.assistance

  return (
    <svg
      viewBox="0 0 320 260"
      className={`w-full max-w-[300px] h-auto select-none pointer-events-none ${detected ? 'cg-float' : ''}`}
      aria-hidden="true"
    >
      {/* Subtle framing corners */}
      <path d="M24 58V28h30" stroke="var(--camera-grid)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M266 28h30v30" stroke="var(--camera-grid)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M296 202v30h-30" stroke="var(--camera-grid)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M54 232H24v-30" stroke="var(--camera-grid)" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Palm connections */}
      <g stroke={strokeColor} strokeWidth="2.2" strokeDasharray={detected ? undefined : '5 5'} opacity={detected ? 0.95 : 0.6}>
        {p.fingers.map((f, i) => (
          <line key={`w-${i}`} x1={p.wrist[0]} y1={p.wrist[1]} x2={f[0][0]} y2={f[0][1]} />
        ))}
        <polyline
          fill="none"
          points={p.fingers.slice(1).map((f) => f[0].join(',')).join(' ')}
        />
        {p.fingers.map((f, i) => (
          <polyline
            key={`f-${i}`}
            fill="none"
            points={f.map((pt) => pt.join(',')).join(' ')}
          />
        ))}
      </g>

      {/* Landmark joints */}
      <g fill={jointColor}>
        <circle cx={p.wrist[0]} cy={p.wrist[1]} r="5" />
        {p.fingers.map((f, i) =>
          f.map((pt, j) => (
            <circle
              key={`j-${i}-${j}`}
              cx={pt[0]}
              cy={pt[1]}
              r={j === f.length - 1 ? 4.8 : 3.6}
            />
          ))
        )}
      </g>
    </svg>
  )
}
