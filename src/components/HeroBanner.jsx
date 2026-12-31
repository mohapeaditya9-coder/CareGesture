import React from 'react'

/**
 * HeroBanner — Original CareGesture Dark Green Header Band
 * Uses the crisp subtle square sheet/grid pattern over a deep dark green gradient.
 */
export function HeroBanner({
  eyebrow,
  title,
  subtitle,
  actions = null,
  rightSlot = null,
  snapshot = null,
  compact = false,
}) {
  const hasRightContent = Boolean(rightSlot)

  return (
    <section
      className={`cg-hero-banner w-full ${
        compact ? 'py-7 sm:py-9' : 'py-10 sm:py-14 lg:py-16'
      }`}
    >
      {/* Sweeping light beams aligned with the 46px sheet/grid background */}
      <div className="cg-hero-light-beams" aria-hidden="true">
        <span className="cg-sheet-beam-x" />
        <span className="cg-sheet-beam-y" />
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 ${
            hasRightContent
              ? 'md:grid-cols-12 md:items-center'
              : snapshot
                ? 'xl:grid-cols-12 xl:items-end'
                : 'lg:grid-cols-1'
          } gap-6 md:gap-6 xl:gap-8`}
        >
          {/* Left column: Eyebrow, bold headline, subtext, CTA buttons */}
          <div
            className={`${
              hasRightContent
                ? 'md:col-span-5 lg:col-span-6'
                : snapshot
                  ? 'xl:col-span-6'
                  : 'max-w-3xl'
            } space-y-4 sm:space-y-5 min-w-0`}
          >
            {eyebrow && (
              <p className="inline-flex items-center gap-2 text-[12.5px] sm:text-[13px] font-bold uppercase tracking-[0.14em] text-emerald-200/95">
                <span
                  className="w-6 h-[2px] rounded-full bg-emerald-300/85"
                  aria-hidden="true"
                />
                <span>{eyebrow}</span>
              </p>
            )}

            <h1
              className={`cg-display font-extrabold tracking-tight leading-[1.08] ${
                compact
                  ? 'text-[28px] sm:text-[32px] lg:text-[36px]'
                  : 'text-[36px] sm:text-[42px] lg:text-[52px]'
              }`}
              style={{ color: 'var(--hero-text)' }}
            >
              {title}
            </h1>

            {subtitle && (
              <p
                className={`leading-relaxed max-w-xl ${
                  compact ? 'text-[15px] sm:text-[16px]' : 'text-[16px] sm:text-[18px]'
                }`}
                style={{ color: 'var(--hero-subtext)' }}
              >
                {subtitle}
              </p>
            )}

            {actions && (
              <div className="flex flex-wrap items-center gap-3 pt-1">{actions}</div>
            )}
          </div>

          {/* Right column: Custom slot (Patient Status / landing bedside frame) */}
          {hasRightContent && (
            <div className="md:col-span-7 lg:col-span-6 flex md:justify-end min-w-0">
              {rightSlot}
            </div>
          )}

          {/* Compact inner-screen stats strip (single glass bar, zero clipping with sidebar) */}
          {!hasRightContent && snapshot && (
            <div className="xl:col-span-6 flex xl:justify-end">
              <div
                className="grid grid-cols-2 sm:grid-cols-4 rounded-2xl overflow-hidden backdrop-blur-md divide-y sm:divide-y-0 sm:divide-x divide-emerald-200/20 w-full xl:w-auto"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(167, 243, 208, 0.25)',
                }}
              >
                {snapshot.metrics.map((m) => (
                  <div key={m.label} className="px-3.5 py-2.5 text-left min-w-0">
                    <p className="text-[11px] font-medium text-emerald-100/80 truncate">
                      {m.label}
                    </p>
                    <p className="cg-display text-[18px] sm:text-[19px] font-extrabold text-white leading-tight tabular-nums whitespace-nowrap mt-0.5">
                      {m.value}
                      {m.unit && (
                        <span className="text-[11.5px] font-semibold text-emerald-200 ml-0.5">
                          {m.unit}
                        </span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
