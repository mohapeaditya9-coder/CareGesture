import React from 'react'
import { Zap, Clock, Hand, Heart, ShieldCheck, Activity } from 'lucide-react'

/**
 * HeroBanner — Signature Dark Green Gradient Hero Band
 * Directly mirrors the reference layout (eyebrow pill, bold tight white headline,
 * optional pill search bar + quick tags + white/glass CTA buttons, and a floating
 * white 2x2 live snapshot card on the right), themed in rich dark forest green.
 */
export function HeroBanner({
  eyebrow,
  title,
  subtitle,
  searchSlot = null,
  tagsLabel = '',
  tags = [],
  actions = null,
  snapshot = null,
  compact = false,
}) {
  return (
    <section
      className={`cg-hero-banner w-full ${
        compact ? 'py-7 sm:py-9' : 'py-10 sm:py-14 lg:py-16'
      }`}
    >
      {/* Subtle floating translucent icon tiles in the background (matching reference aesthetic) */}
      <div
        className="cg-hero-decor hidden md:flex items-center justify-center w-14 h-14 top-8 left-[43%] -rotate-6"
        aria-hidden="true"
      >
        <Hand size={24} className="text-white/25" />
      </div>
      <div
        className="cg-hero-decor hidden lg:flex items-center justify-center w-20 h-20 top-12 right-[32%] rotate-6"
        aria-hidden="true"
      >
        <Activity size={34} className="text-white/20" />
      </div>
      <div
        className="cg-hero-decor hidden md:flex items-center justify-center w-12 h-12 bottom-10 left-[38%] rotate-12"
        aria-hidden="true"
      >
        <Heart size={20} className="text-white/20" />
      </div>
      <div
        className="cg-hero-decor hidden lg:flex items-center justify-center w-16 h-16 bottom-8 right-[6%] -rotate-6"
        aria-hidden="true"
      >
        <ShieldCheck size={28} className="text-white/20" />
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 ${
            snapshot ? 'lg:grid-cols-12' : 'lg:grid-cols-1'
          } gap-8 lg:gap-10 items-center`}
        >
          {/* Left column: Eyebrow, bold headline, subtext, optional search pill, tags, buttons */}
          <div className={`${snapshot ? 'lg:col-span-7' : 'max-w-3xl'} space-y-5`}>
            {eyebrow && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[13px] font-semibold cg-hero-pill">
                <SparkDot />
                <span>{eyebrow}</span>
              </div>
            )}

            <h1
              className={`cg-display font-extrabold tracking-tight leading-[1.06] ${
                compact
                  ? 'text-[28px] sm:text-[34px] lg:text-[38px]'
                  : 'text-[36px] sm:text-[46px] lg:text-[54px]'
              }`}
              style={{ color: 'var(--hero-text)' }}
            >
              {title}
            </h1>

            {subtitle && (
              <p
                className={`leading-relaxed max-w-2xl ${
                  compact ? 'text-[15px] sm:text-[17px]' : 'text-[16px] sm:text-[18px]'
                }`}
                style={{ color: 'var(--hero-subtext)' }}
              >
                {subtitle}
              </p>
            )}

            {searchSlot && <div className="pt-1 max-w-xl">{searchSlot}</div>}

            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {tagsLabel && (
                  <span className="text-[13px] font-medium text-emerald-100/85 mr-1">
                    {tagsLabel}
                  </span>
                )}
                {tags.map((tag) => (
                  <button
                    key={tag.label}
                    type="button"
                    onClick={tag.onClick}
                    className="px-3 py-1 rounded-full text-[12.5px] font-semibold text-white/95 transition-colors hover:bg-white/25"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.14)',
                      border: '1px solid rgba(255, 255, 255, 0.22)',
                    }}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            )}

            {actions && (
              <div className="flex flex-wrap items-center gap-3 pt-2">{actions}</div>
            )}
          </div>

          {/* Right column: Floating white rounded-3xl Snapshot Card */}
          {snapshot && (
            <div className="lg:col-span-5 flex lg:justify-end">
              <div className="cg-hero-snapshot w-full max-w-[460px] p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Zap
                      size={18}
                      className="shrink-0"
                      style={{ color: 'var(--brand-primary)' }}
                      aria-hidden="true"
                    />
                    <h2
                      className="cg-display text-[17px] font-extrabold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {snapshot.title}
                    </h2>
                  </div>
                  {snapshot.statusLabel && (
                    <span className="cg-live-pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-bold shrink-0 whitespace-nowrap">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: '#10b981' }}
                        aria-hidden="true"
                      />
                      <span>{snapshot.statusLabel}</span>
                    </span>
                  )}
                </div>

                {/* 2x2 inner stat tiles */}
                <div className="grid grid-cols-2 gap-3">
                  {snapshot.metrics.map((m) => (
                    <div key={m.label} className="cg-snapshot-tile p-3.5 sm:p-4 space-y-1">
                      <p
                        className="text-[12px] sm:text-[13px] font-medium truncate"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {m.label}
                      </p>
                      <p
                        className="cg-display text-[22px] sm:text-[26px] font-extrabold leading-tight tabular-nums truncate"
                        style={{ color: m.color || 'var(--text-primary)' }}
                      >
                        {m.value}
                        {m.unit && (
                          <span
                            className="text-[14px] font-bold ml-1"
                            style={{ color: m.unitColor || 'var(--text-secondary)' }}
                          >
                            {m.unit}
                          </span>
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                {snapshot.footer && (
                  <div
                    className="flex items-center justify-center gap-1.5 pt-1 text-[12.5px] font-medium"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Clock size={14} aria-hidden="true" />
                    <span>{snapshot.footer}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function SparkDot() {
  return (
    <span
      className="w-2 h-2 rounded-full shrink-0"
      style={{ backgroundColor: '#34d399' }}
      aria-hidden="true"
    />
  )
}
