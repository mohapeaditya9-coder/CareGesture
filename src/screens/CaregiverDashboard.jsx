import React, { useMemo, useState } from 'react'
import {
  Bell,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  VolumeX,
  Zap,
  Loader2,
  Check,
} from 'lucide-react'
import { GestureIcon } from '../components/GestureIcons'
import {
  StatusChip,
  SourceBadge,
  EmptyState,
  SkeletonCard,
} from '../components/StatusComponents'
import { formatClockTime, formatRelativeTime } from '../data/mockData'

/**
 * Screen 2: Caregiver Dashboard
 * --------------------------------------------------------------------------
 * Designed to be understood in two seconds from across a room:
 * - Header summary counters: Pending, Acknowledged today, Overdue
 * - Sound/speech toggle (Web Speech API) + mute control
 * - Live request queue cards ordered by urgency then newest
 * - Escalation ladder: Normal -> Highlighted (Reminder) -> Gently Pulsing (Overdue)
 * - Prominent Acknowledge button with one-click Undo toast (handled in App)
 * - Calm empty state: "No requests. All patients are comfortable."
 *
 * BACKEND_HOOK: Subscribe to WebSocket / polling endpoint for live requests,
 * and POST /api/requests/{id}/acknowledge when the caregiver clicks Acknowledge.
 */
export function CaregiverDashboard({
  queue,
  acknowledgedTodayCount,
  speechEnabled,
  muted,
  onToggleSpeech,
  onToggleMute,
  onAcknowledge,
  onSimulateOverdue,
  onSpeakText,
  tick, // forces live "x min ago" refresh
}) {
  const [isLoading, setIsLoading] = useState(false)

  const pendingCount = queue.length
  const overdueCount = queue.filter((r) => r.escalationLevel >= 2).length

  // Sort most urgent first, then newest first
  const sortedQueue = useMemo(() => {
    return [...queue].sort((a, b) => {
      if (b.escalationLevel !== a.escalationLevel) {
        return b.escalationLevel - a.escalationLevel
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, tick])

  return (
    <div className="space-y-6">
      {/* Header + audio controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Caregiver Dashboard
          </h1>
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            Live queue sorted by urgency and arrival time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Speech aloud toggle */}
          <button
            type="button"
            onClick={onToggleSpeech}
            aria-pressed={speechEnabled}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] rounded-xl font-semibold text-[16px] border transition-colors"
            style={{
              backgroundColor: speechEnabled ? 'var(--brand-tint)' : 'var(--bg-surface)',
              color: speechEnabled ? 'var(--brand-primary)' : 'var(--text-secondary)',
              borderColor: speechEnabled ? 'var(--brand-primary)' : 'var(--border-strong)',
            }}
          >
            <Bell size={18} aria-hidden="true" />
            <span>Speak requests: {speechEnabled ? 'On' : 'Off'}</span>
          </button>

          {/* Mute toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Unmute alerts' : 'Mute alerts'}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] rounded-xl font-semibold text-[16px] border transition-colors"
            style={{
              backgroundColor: muted ? 'var(--status-neutral-bg)' : 'var(--bg-surface)',
              color: muted ? 'var(--status-neutral-fg)' : 'var(--text-primary)',
              borderColor: 'var(--border-strong)',
            }}
          >
            {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
            <span>{muted ? 'Muted' : 'Sound on'}</span>
          </button>
        </div>
      </div>

      {/* Glanceable Summary Counters */}
      <section
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        aria-label="Request summary counters"
      >
        <div className="cg-card p-5 flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--status-pending-bg)',
              color: 'var(--status-pending-fg)',
            }}
          >
            <Clock size={28} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div>
            <p className="text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Pending
            </p>
            <p
              className="text-[36px] font-bold leading-none mt-1 tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            >
              {pendingCount}
            </p>
          </div>
        </div>

        <div className="cg-card p-5 flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--status-ack-bg)',
              color: 'var(--status-ack-fg)',
            }}
          >
            <CheckCircle2 size={28} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div>
            <p className="text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Acknowledged today
            </p>
            <p
              className="text-[36px] font-bold leading-none mt-1 tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            >
              {acknowledgedTodayCount}
            </p>
          </div>
        </div>

        <div
          className="cg-card p-5 flex items-center gap-4"
          style={{
            borderColor: overdueCount > 0 ? 'var(--status-overdue-border)' : undefined,
            borderWidth: overdueCount > 0 ? '2px' : '1px',
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: overdueCount > 0 ? 'var(--status-overdue-bg)' : 'var(--status-neutral-bg)',
              color: overdueCount > 0 ? 'var(--status-overdue-fg)' : 'var(--status-neutral-fg)',
            }}
          >
            <AlertTriangle size={28} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div>
            <p className="text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Overdue
            </p>
            <p
              className="text-[36px] font-bold leading-none mt-1 tabular-nums"
              style={{
                color: overdueCount > 0 ? 'var(--status-overdue-fg)' : 'var(--text-primary)',
              }}
            >
              {overdueCount}
            </p>
          </div>
        </div>
      </section>

      {/* Queue section toolbar + demo escalation trigger */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
            Live request queue
          </h2>
          <span className="text-[15px]" style={{ color: 'var(--text-muted)' }}>
            Escalation: Normal → Reminder → Overdue
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSimulateOverdue}
            className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] text-[15px]"
          >
            <Zap size={17} aria-hidden="true" />
            <span>Simulate escalating request</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsLoading(true)
              setTimeout(() => setIsLoading(false), 1600)
            }}
            className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] text-[15px]"
          >
            <Loader2 size={16} aria-hidden="true" />
            <span>Skeleton preview</span>
          </button>
        </div>
      </div>

      {/* Queue cards */}
      {isLoading ? (
        <div className="space-y-4">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      ) : sortedQueue.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No requests. All patients are comfortable."
          description="New hand-gesture or manual requests will appear here immediately."
          actionLabel="Simulate a demo request"
          onAction={onSimulateOverdue}
        />
      ) : (
        <div className="space-y-4" aria-live="polite">
          {sortedQueue.map((req) => {
            const level = req.escalationLevel || 0
            const isOverdue = level >= 2
            const isReminder = level === 1

            const cardBorderColor = isOverdue
              ? 'var(--status-overdue-border)'
              : isReminder
                ? 'var(--status-pending-border)'
                : 'var(--border-default)'

            const cardBg = isOverdue
              ? 'var(--status-overdue-bg)'
              : isReminder
                ? 'var(--status-pending-bg)'
                : 'var(--bg-surface)'

            return (
              <article
                key={req.id}
                className={`rounded-2xl border p-5 sm:p-6 transition-all ${
                  isOverdue ? 'cg-overdue-pulse' : ''
                }`}
                style={{
                  backgroundColor: cardBg,
                  borderColor: cardBorderColor,
                  borderLeftWidth: isOverdue ? '8px' : isReminder ? '6px' : '4px',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-5">
                  {/* Gesture Icon */}
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: isOverdue
                        ? 'var(--status-overdue-fg)'
                        : isReminder
                          ? 'var(--status-pending-fg)'
                          : 'var(--brand-primary)',
                      border: `1px solid ${cardBorderColor}`,
                    }}
                  >
                    <GestureIcon type={req.requestType} size={40} />
                  </div>

                  {/* Main Details */}
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusChip
                        status={isOverdue ? 'overdue' : isReminder ? 'reminder' : 'pending'}
                      />
                      <SourceBadge source={req.source} />
                      <span
                        className="text-[15px] font-medium"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {req.room} • {formatClockTime(req.createdAt)} ({formatRelativeTime(req.createdAt)})
                      </span>
                    </div>

                    <h3
                      className="text-[22px] sm:text-[24px] font-bold leading-snug"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {req.text}
                    </h3>

                    {isOverdue && (
                      <p className="text-[15px] font-semibold" style={{ color: 'var(--status-overdue-fg)' }}>
                        Needs attention — waiting longer than your reminder threshold.
                      </p>
                    )}
                    {isReminder && !isOverdue && (
                      <p className="text-[15px] font-medium" style={{ color: 'var(--status-pending-fg)' }}>
                        Gentle reminder: request is approaching escalation time.
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2.5 shrink-0 md:flex-col lg:flex-row">
                    {speechEnabled && !muted && (
                      <button
                        type="button"
                        onClick={() => onSpeakText(req.text)}
                        aria-label={`Read aloud: ${req.text}`}
                        title="Read aloud"
                        className="cg-btn-secondary w-12 h-[54px] flex items-center justify-center shrink-0"
                      >
                        <Volume2 size={20} aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onAcknowledge(req.id)}
                      className="cg-btn-primary flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[54px] text-[18px] whitespace-nowrap"
                    >
                      <Check size={20} strokeWidth={2.5} aria-hidden="true" />
                      <span>Acknowledge</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Calm legend explaining the escalation ladder */}
      <div
        className="cg-card-subtle p-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          Escalation ladder:
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--border-strong)' }} />
          Normal card
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--status-pending-border)' }} />
          Highlighted reminder
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--status-overdue-border)' }} />
          Gentle pulse when overdue (respects reduced motion)
        </span>
      </div>
    </div>
  )
}
