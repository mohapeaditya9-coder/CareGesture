import React, { useMemo } from 'react'
import {
  Bell,
  AlertTriangle,
  Volume2,
  VolumeX,
  Check,
  Heart,
  Zap,
  CheckCircle2,
  Clock,
} from 'lucide-react'
import { GestureIcon } from '../components/GestureIcons'
import { StatusChip, SourceBadge, EmptyState } from '../components/StatusComponents'
import { formatClockTime, formatRelativeTime } from '../data/mockData'

/**
 * NotificationsView — Live Care Alert & Notification Center
 * Shows incoming emergency/overdue/reminder/pending alerts from the queue,
 * recent family reassurance notes, and sound/speech notification toggles.
 */
export function NotificationsView({
  queue,
  familyNotes,
  speechEnabled,
  muted,
  onToggleSpeech,
  onToggleMute,
  onAcknowledge,
  onSimulateOverdue,
  onSpeakText,
  onOpenCaregiver,
  t,
  tick,
}) {
  const sortedAlerts = useMemo(() => {
    return [...queue].sort((a, b) => {
      const aEmerg = a.requestType === 'emergency' ? 1 : 0
      const bEmerg = b.requestType === 'emergency' ? 1 : 0
      if (bEmerg !== aEmerg) return bEmerg - aEmerg
      if ((b.escalationLevel || 0) !== (a.escalationLevel || 0)) {
        return (b.escalationLevel || 0) - (a.escalationLevel || 0)
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, tick])

  const overdueCount = queue.filter((r) => r.requestType === 'emergency' || (r.escalationLevel || 0) >= 2).length

  return (
    <div className="space-y-6">
      {/* Alert Preference Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border"
            style={{
              backgroundColor: overdueCount > 0 ? 'var(--status-overdue-bg)' : 'var(--brand-tint)',
              borderColor: overdueCount > 0 ? 'var(--status-overdue-border)' : 'var(--border-default)',
              color: overdueCount > 0 ? 'var(--status-overdue-fg)' : 'var(--brand-primary)',
            }}
          >
            <Bell size={14} aria-hidden="true" />
            <span>{queue.length} active alert{queue.length === 1 ? '' : 's'}</span>
          </span>
          {overdueCount > 0 && (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border"
              style={{
                backgroundColor: 'var(--status-overdue-bg)',
                borderColor: 'var(--status-overdue-border)',
                color: 'var(--status-overdue-fg)',
              }}
            >
              <AlertTriangle size={14} aria-hidden="true" />
              <span>{overdueCount} urgent</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSpeech}
            aria-pressed={speechEnabled}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl font-semibold text-[14px] border transition-colors"
            style={{
              backgroundColor: speechEnabled ? 'var(--brand-tint)' : 'var(--bg-surface)',
              color: speechEnabled ? 'var(--brand-primary)' : 'var(--text-secondary)',
              borderColor: speechEnabled ? 'var(--brand-primary)' : 'var(--border-default)',
            }}
          >
            <Bell size={16} aria-hidden="true" />
            <span>{speechEnabled ? t('caregiver.speakOn') : t('caregiver.speakOff')}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl font-semibold text-[14px] border transition-colors"
            style={{
              backgroundColor: muted ? 'var(--status-neutral-bg)' : 'var(--bg-surface)',
              color: muted ? 'var(--status-neutral-fg)' : 'var(--text-primary)',
              borderColor: 'var(--border-default)',
            }}
          >
            {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
            <span>{muted ? t('caregiver.muted') : t('caregiver.soundOn')}</span>
          </button>

          <button
            type="button"
            onClick={onSimulateOverdue}
            className="cg-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-[14px]"
          >
            <Zap size={15} aria-hidden="true" />
            <span>Test Alert</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Active Alert Notifications */}
        <section className="lg:col-span-8 space-y-4" aria-labelledby="active-alerts-heading">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="active-alerts-heading"
              className="cg-display text-[20px] font-extrabold"
              style={{ color: 'var(--text-primary)' }}
            >
              Active Request Alerts
            </h2>
            <button
              type="button"
              onClick={onOpenCaregiver}
              className="text-[13.5px] font-bold underline underline-offset-4"
              style={{ color: 'var(--brand-primary)' }}
            >
              Open Caregiver Queue
            </button>
          </div>

          {sortedAlerts.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="All caught up"
              description="No unacknowledged patient alerts right now. New gesture or button requests will appear here immediately."
              actionLabel="Send test alert"
              onAction={onSimulateOverdue}
            />
          ) : (
            <div className="space-y-3">
              {sortedAlerts.map((req) => {
                const isEmergency = req.requestType === 'emergency'
                const level = req.escalationLevel || 0
                const isOverdue = isEmergency || level >= 2
                const isReminder = !isOverdue && level === 1
                const displayText = t(`requests.${req.requestType}.text`)

                const borderColor = isOverdue
                  ? 'var(--status-overdue-border)'
                  : isReminder
                    ? 'var(--status-pending-border)'
                    : 'var(--border-default)'

                const bgColor = isOverdue
                  ? 'var(--status-overdue-bg)'
                  : isReminder
                    ? 'var(--status-pending-bg)'
                    : 'var(--bg-surface)'

                return (
                  <article
                    key={req.id}
                    className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                      isOverdue ? 'cg-overdue-pulse' : ''
                    }`}
                    style={{
                      backgroundColor: bgColor,
                      borderColor,
                      borderLeftWidth: isOverdue ? '6px' : isReminder ? '5px' : '4px',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: isOverdue
                            ? 'var(--status-overdue-fg)'
                            : isReminder
                              ? 'var(--status-pending-fg)'
                              : 'var(--brand-primary)',
                          border: `1px solid ${borderColor}`,
                        }}
                      >
                        <GestureIcon type={req.requestType} size={28} />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusChip
                            t={t}
                            size="sm"
                            status={isOverdue ? 'overdue' : isReminder ? 'reminder' : 'pending'}
                            labelOverride={isEmergency ? t('status.urgent') : undefined}
                          />
                          <SourceBadge t={t} source={req.source} />
                          <span className="inline-flex items-center gap-1 text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                            <Clock size={13} aria-hidden="true" />
                            <span>
                              {formatClockTime(req.createdAt)} ({formatRelativeTime(req.createdAt)})
                            </span>
                          </span>
                        </div>
                        <p className="text-[17px] font-bold" style={{ color: 'var(--text-primary)' }}>
                          {displayText}
                        </p>
                        <p className="text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
                          {req.room}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!muted && (
                          <button
                            type="button"
                            onClick={() => onSpeakText(displayText, true)}
                            aria-label={`${t('caregiver.readAloud')}: ${displayText}`}
                            className="cg-btn-secondary w-10 h-10 flex items-center justify-center shrink-0"
                          >
                            <Volume2 size={17} aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onAcknowledge(req.id)}
                          className="cg-btn-primary inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] text-[14px] whitespace-nowrap"
                        >
                          <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                          <span>{t('caregiver.ackBtn')}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* Family Notes & Reassurance Notifications */}
        <section className="lg:col-span-4 space-y-4" aria-labelledby="family-notifs-heading">
          <h2
            id="family-notifs-heading"
            className="cg-display text-[20px] font-extrabold"
            style={{ color: 'var(--text-primary)' }}
          >
            Family Notes
          </h2>

          <div className="cg-card divide-y" style={{ borderColor: 'var(--border-default)' }}>
            {familyNotes.length === 0 ? (
              <p className="p-5 text-[14.5px]" style={{ color: 'var(--text-muted)' }}>
                No family notes yet.
              </p>
            ) : (
              familyNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-4 flex items-start gap-3"
                  style={{ borderColor: 'var(--border-default)' }}
                >
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
                  >
                    <Heart size={16} fill="currentColor" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <p className="text-[14.5px] font-medium leading-snug" style={{ color: 'var(--text-primary)' }}>
                      “{note.text}”
                    </p>
                    <p className="text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
                      {note.from} • {formatRelativeTime(note.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
