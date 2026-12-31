import React from 'react'

/**
 * HandIconPatternBg — Subtle repeating line-art hand-gesture wallpaper pattern
 * inspired by minimalist outline hand icons (open palm, thumbs-up, peace/V-sign,
 * fist, shaka/water, ok/pinch, heart-hand, relaxed hand).
 * Renders crisp light-mint strokes over dark green hero surfaces.
 */
export function HandIconPatternBg({ variant = 'hero' }) {
  const isHero = variant === 'hero'
  const patternId = isHero ? 'cg-hand-tile-hero' : 'cg-hand-tile-page'
  const strokeColor = isHero ? 'rgba(220, 252, 236, 0.22)' : 'rgba(6, 78, 59, 0.055)'

  return (
    <div
      className={isHero ? 'cg-hand-pattern-layer' : 'cg-hand-pattern-page'}
      aria-hidden="true"
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={patternId}
            width="280"
            height="190"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Row 1, 1: Open palm */}
              <g transform="translate(18,14) rotate(-8 20 20) scale(0.86)">
                <path d="M16 25V12a2.5 2.5 0 0 1 5 0v10" />
                <path d="M21 22V8.5a2.5 2.5 0 0 1 5 0V22" />
                <path d="M26 22V10.5a2.5 2.5 0 0 1 5 0V24" />
                <path d="M31 23v-7.5a2.5 2.5 0 0 1 5 0V28c0 7.5-5.2 13-12 13s-11.5-4.4-13-10.5l-2.3-8.3a2.6 2.6 0 0 1 4.9-1.8L16 26" />
              </g>

              {/* Row 1, 2: Thumbs-up */}
              <g transform="translate(108,16) rotate(9 20 20) scale(0.86)">
                <path d="M16 22H10a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h6V22z" />
                <path d="M16 22l5.6-11.8A3 3 0 0 1 24.3 8.5c1.8 0 3.2 1.5 3.1 3.3L26.7 19h9.1a3.2 3.2 0 0 1 3.1 3.8l-2 11.2A5.5 5.5 0 0 1 31.5 39H16" />
                <path d="M29 25h6" opacity="0.65" />
                <path d="M28.5 30.5h5.5" opacity="0.65" />
              </g>

              {/* Row 1, 3: Heart in hands / Care */}
              <g transform="translate(202,12) rotate(-5 20 20) scale(0.88)">
                <path d="M24 23s-7-4.5-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 31 14c0 4.5-7 9-7 9z" />
                <path d="M10 27c2 0 4 1.5 5.5 4l3 5" />
                <path d="M38 27c-2 0-4 1.5-5.5 4l-3 5" />
                <path d="M10 27v9c0 3 2.5 5 5.5 5h17c3 0 5.5-2 5.5-5v-9" />
              </g>

              {/* Row 2, 1 (staggered): Shaka / Water */}
              <g transform="translate(58,104) rotate(6 20 20) scale(0.86)">
                <path d="M16 27l-6.5-5.2a2.6 2.6 0 0 1 3.3-4l5.2 4" />
                <rect x="18" y="21" width="5" height="8" rx="2.5" />
                <rect x="23" y="20" width="5" height="9" rx="2.5" />
                <rect x="28" y="21" width="5" height="8" rx="2.5" />
                <path d="M33 25l4.2-10.2a2.4 2.4 0 0 1 4.4 1.8L37 30c-1.8 6.5-6.6 11-13 11-5.6 0-9.6-3.4-11.2-8.2" />
              </g>

              {/* Row 2, 2: V-sign / Peace */}
              <g transform="translate(152,102) rotate(-10 20 20) scale(0.86)">
                <path d="M20 25l-4.5-15a2.6 2.6 0 0 1 5-1.4L24.5 22" />
                <path d="M24.5 22l3.8-13.5a2.6 2.6 0 0 1 5 1.4L29 25" />
                <rect x="28" y="24" width="5" height="8" rx="2.5" />
                <rect x="33" y="25" width="4.8" height="7" rx="2.4" />
                <path d="M16 25c0 8.5 4.8 14.5 11.8 14.5 6.4 0 10.2-4.8 10.2-11" />
                <path d="M15.5 26.5h11a2.6 2.6 0 0 1 0 5.2h-4.5" />
              </g>

              {/* Row 2, 3: Closed fist */}
              <g transform="translate(232,106) rotate(8 20 20) scale(0.82)">
                <rect x="13" y="15" width="6" height="12" rx="3" />
                <rect x="19" y="13" width="6" height="13" rx="3" />
                <rect x="25" y="13.5" width="6" height="12.5" rx="3" />
                <rect x="31" y="16" width="5.5" height="11" rx="2.75" />
                <path d="M13 24c0 9 4.5 15 12 15s11.5-5.2 11.5-12.5" />
                <path d="M14.5 26.5h13a3 3 0 0 1 0 6h-5" />
              </g>

              {/* Row 2, edge wrap: Bunched fingertips / OK */}
              <g transform="translate(-14,112) rotate(-7 20 20) scale(0.8)">
                <path d="M24 9c-2 0-3.5 1.8-3.5 4l.5 7" />
                <path d="M18.5 13c-1.8.8-2.4 3-1.4 5l3 6.5" />
                <path d="M29.5 13c1.8.8 2.4 3 1.4 5l-2.5 5.5" />
                <path d="M15.5 22c-1 2.2-.8 5.2.6 8.2C18 34.4 20.6 38 24.5 38s7.2-3.4 8.6-8c1.2-3.8.6-7.6-1.2-10.5" />
              </g>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  )
}
