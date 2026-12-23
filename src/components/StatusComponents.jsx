import React from 'react'
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Hand,
  CameraOff,
  Cpu,
  Smartphone,
  Sparkles,
} from 'lucide-react'

/**
 * StatusChip — Always combines colour + icon + clear text (never colour alone).
 */
export function StatusChip({ status, labelOverride, size = 'md', className = '', t }) {
  const configs = {
    pending: {
      fg: 'var(--status-pending-fg)',
      bg: 'var(--status-pending-bg)',
      border: 'var(--status-pending-border)',
      Icon: Clock,
      label: t ? t('status.pending') : 'Pending',
    },
    reminder: {
      fg: 'var(--status-pending-fg)',
      bg: 'var(--status-pending-bg)',
      border: 'var(--status-pending-border)',
      Icon: Clock,
      label: t ? t('status.reminder') : 'Reminder',
    },
    acknowledged: {
      fg: 'var(--status-ack-fg)',
      bg: 'var(--status-ack-bg)',
      border: 'var(--status-ack-border)',
      Icon: CheckCircle2,
      label: t ? t('status.acknowledged') : 'Acknowledged',
    },
    overdue: {
      fg: 'var(--status-overdue-fg)',
      bg: 'var(--status-overdue-bg)',
      border: 'var(--status-overdue-border)',
      Icon: AlertTriangle,
      label: t ? t('status.overdue') : 'Overdue',
    },
    neutral: {
      fg: 'var(--status-neutral-fg)',
      bg: 'var(--status-neutral-bg)',
      border: 'var(--status-neutral-border)',
      Icon: Hand,
      label: t ? t('status.neutral') : 'Idle',
    },
  }

  const cfg = configs[status] || configs.neutral
  const Icon = cfg.Icon
  const padding = size === 'sm' ? 'px-2.5 py-1 text-[14px]' : 'px-3 py-1.5 text-[15px]'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border whitespace-nowrap ${padding} ${className}`}
      style={{
        color: cfg.fg,
        backgroundColor: cfg.bg,
        borderColor: cfg.border,
      }}
    >
      <Icon size={size === 'sm' ? 15 : 17} strokeWidth={2.2} aria-hidden="true" />
      <span>{labelOverride || cfg.label}</span>
    </span>
  )
}

/**
 * SourceBadge — Shows whether a request came from a Hand Gesture or Manual button.
 */
export function SourceBadge({ source, t }) {
  const isGesture = source === 'Gesture'
  const Icon = isGesture ? Hand : Smartphone
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[14px] font-medium border whitespace-nowrap"
      style={{
        color: isGesture ? 'var(--brand-primary)' : 'var(--brand-secondary)',
        backgroundColor: 'var(--brand-tint)',
        borderColor: 'var(--border-default)',
      }}
    >
      <Icon size={15} strokeWidth={2.1} aria-hidden="true" />
      <span>{t ? t(`source.${source}`) : source}</span>
    </span>
  )
}

/**
 * CircularProgressRing — Used in Patient View ("Hold steady...") and
 * Calibration Wizard (10-second gesture recording countdown).
 */
export function CircularProgressRing({
  progress = 0, // 0 to 100
  size = 112,
  strokeWidth = 9,
  color = 'var(--brand-primary)',
  trackColor = 'var(--border-default)',
  children,
  label = 'Progress',
}) {
  const clamped = Math.max(0, Math.min(100, progress))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 80ms linear' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}

/**
 * SkeletonCard — Calm loading placeholder for queue, history, or metrics.
 */
export function SkeletonCard({ lines = 3, heightClass = '' }) {
  return (
    <div
      className={`cg-card p-6 space-y-4 ${heightClass}`}
      aria-busy="true"
      aria-label="Loading content"
    >
      <div className="flex items-center gap-4">
        <div className="cg-skeleton w-12 h-12 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="cg-skeleton h-5 w-2/3" />
          <div className="cg-skeleton h-4 w-1/3" />
        </div>
      </div>
      {lines > 2 && <div className="cg-skeleton h-4 w-full" />}
      {lines > 3 && <div className="cg-skeleton h-11 w-40 rounded-xl" />}
    </div>
  )
}

/**
 * EmptyState — Friendly zero-data message with icon and optional action button.
 */
export function EmptyState({ icon: Icon = CheckCircle2, title, description, actionLabel, onAction }) {
  return (
    <div className="cg-card p-10 text-center flex flex-col items-center justify-center gap-4">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: 'var(--status-ack-bg)', color: 'var(--status-ack-fg)' }}
      >
        <Icon size={32} strokeWidth={2} aria-hidden="true" />
      </div>
      <div className="space-y-2 max-w-md">
        <h3 className="text-[22px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h3>
        {description && (
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            {description}
          </p>
        )}
      </div>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="cg-btn-secondary px-5 py-3 min-h-[52px] text-[17px]">
          {actionLabel}
        </button>
      )}
    </div>
  )
}

/**
 * ErrorBanner — Clear accessible error states (camera not found, model not loaded).
 */
export function ErrorBanner({ type = 'camera', onRetry, onDismiss, t }) {
  const configs = {
    camera: {
      Icon: CameraOff,
      title: t ? t('common.cameraErrorTitle') : 'Camera not found',
      message: t
        ? t('common.cameraErrorMsg')
        : 'We could not connect to a webcam. You can still use the large request buttons below at any time.',
      action: t ? t('common.cameraRetry') : 'Retry camera check',
    },
    model: {
      Icon: Cpu,
      title: t ? t('common.modelErrorTitle') : 'Gesture recognition model not loaded',
      message: t
        ? t('common.modelErrorMsg')
        : 'Hand-gesture detection is paused in this prototype state. Manual request buttons remain ready to use.',
      action: t ? t('common.modelRetry') : 'Reload model',
    },
  }
  const cfg = configs[type] || configs.camera
  const Icon = cfg.Icon

  return (
    <div
      role="alert"
      className="rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center gap-4"
      style={{
        backgroundColor: 'var(--status-overdue-bg)',
        borderColor: 'var(--status-overdue-border)',
        color: 'var(--status-overdue-fg)',
      }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--status-overdue-fg)' }}
      >
        <Icon size={26} strokeWidth={2} aria-hidden="true" />
      </div>
      <div className="flex-1 space-y-1">
        <p className="text-[19px] font-semibold">{cfg.title}</p>
        <p className="text-[16px]" style={{ color: 'var(--text-primary)' }}>
          {cfg.message}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="cg-btn-secondary px-4 py-2.5 min-h-[48px] text-[16px]"
          >
            {cfg.action}
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="px-3 py-2.5 min-h-[48px] rounded-xl font-medium underline text-[16px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {t ? t('common.dismiss') : 'Dismiss'}
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * SampleDataBadge — Explicit label required on all Model Results numbers.
 */
export function SampleDataBadge({ className = '', t }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[13px] font-semibold border whitespace-nowrap ${className}`}
      style={{
        color: 'var(--status-pending-fg)',
        backgroundColor: 'var(--status-pending-bg)',
        borderColor: 'var(--status-pending-border)',
      }}
    >
      <Sparkles size={13} aria-hidden="true" />
      {t ? t('common.sampleData') : 'sample data'}
    </span>
  )
}
