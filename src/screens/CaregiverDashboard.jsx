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
  CheckCheck,
  RotateCcw,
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
 * Screen 2: Caregiver Dashboard (Multilingual)
 * Two-step workflow: Acknowledge (in progress) -> Mark Done (completed & archived).
 * BACKEND_HOOK: Subscribe to WebSocket / polling endpoint for live requests,
 * POST /api/requests/{id}/acknowledge, and POST /api/requests/{id}/complete.
 */
export function CaregiverDashboard({
  queue,
  history = [],
  acknowledgedTodayCount,
  speechEnabled,
  muted,
  t,
  onToggleSpeech,
  onToggleMute,
  onAcknowledge,
  onUndoAcknowledge,
  onComplete,
  onSimulateOverdue,
  onSpeakText,
  tick,
}) {
  const [isLoading, setIsLoading] = useState(false)

  const pendingQueue = useMemo(() => {
    return queue
      .filter((r) => r.status !== 'acknowledged')
      .sort((a, b) => {
        const aEmerg = a.requestType === 'emergency' ? 1 : 0
        const bEmerg = b.requestType === 'emergency' ? 1 : 0
        if (bEmerg !== aEmerg) return bEmerg - aEmerg
        if (b.escalationLevel !== a.escalationLevel) {
          return b.escalationLevel - a.escalationLevel
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, tick])

  const acknowledgedQueue = useMemo(() => {
    return queue
      .filter((r) => r.status === 'acknowledged')
      .sort((a, b) => {
        return (
          new Date(b.acknowledgedAt || b.createdAt).getTime() -
          new Date(a.acknowledgedAt || a.createdAt).getTime()
        )
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, tick])

  const pendingCount = pendingQueue.length
  const acknowledgedCount = acknowledgedQueue.length
  const overdueCount = pendingQueue.filter((r) => r.escalationLevel >= 2).length
  const activeEmergencies = pendingQueue.filter((r) => r.requestType === 'emergency')
  const recentDone = history.slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Urgent Emergency Alert Banner (always visible when an emergency is active) */}
      {activeEmergencies.length > 0 && (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-2xl border-2 p-5 flex flex-col sm:flex-row sm:items-center gap-4 cg-overdue-pulse"
          style={{
            backgroundColor: 'var(--status-overdue-bg)',
            borderColor: 'var(--status-overdue-border)',
            color: 'var(--status-overdue-fg)',
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--status-overdue-border)', color: '#ffffff' }}
          >
            <AlertTriangle size={30} strokeWidth={2.3} aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-[19px] font-bold">{t('caregiver.urgentAlertTitle')}</p>
            <p className="text-[16px]" style={{ color: 'var(--text-primary)' }}>
              {activeEmergencies[0].room} — {t('requests.emergency.text')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAcknowledge(activeEmergencies[0].id)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[52px] rounded-xl font-bold text-[17px] shrink-0"
            style={{ backgroundColor: 'var(--status-overdue-border)', color: '#ffffff' }}
          >
            <Check size={19} strokeWidth={2.6} aria-hidden="true" />
            <span>{t('caregiver.urgentAlertAck')}</span>
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[14px] font-semibold" style={{ color: 'var(--text-muted)' }}>
          {t('caregiver.escalationHint')}
        </span>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleSpeech}
            aria-pressed={speechEnabled}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl font-semibold text-[15px] border transition-colors"
            style={{
              backgroundColor: speechEnabled ? 'var(--brand-tint)' : 'var(--bg-surface)',
              color: speechEnabled ? 'var(--brand-primary)' : 'var(--text-secondary)',
              borderColor: speechEnabled ? 'var(--brand-primary)' : 'var(--border-strong)',
            }}
          >
            <Bell size={17} aria-hidden="true" />
            <span>{speechEnabled ? t('caregiver.speakOn') : t('caregiver.speakOff')}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? t('caregiver.soundOn') : t('caregiver.muted')}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl font-semibold text-[15px] border transition-colors"
            style={{
              backgroundColor: muted ? 'var(--status-neutral-bg)' : 'var(--bg-surface)',
              color: muted ? 'var(--status-neutral-fg)' : 'var(--text-primary)',
              borderColor: 'var(--border-strong)',
            }}
          >
            {muted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
            <span>{muted ? t('caregiver.muted') : t('caregiver.soundOn')}</span>
          </button>
        </div>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label={t('caregiver.title')}>
        <div className="cg-card p-5 flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--icon-chip-bg)', color: 'var(--icon-accent)' }}
          >
            <Clock size={24} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>
              {t('caregiver.pendingLabel')}
            </p>
            <p className="text-[32px] font-bold leading-none mt-1 tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {pendingCount}
            </p>
          </div>
        </div>

        <div
          className="cg-card p-5 flex items-center gap-4"
          style={{
            borderColor: acknowledgedCount > 0 ? 'var(--brand-accent)' : undefined,
            borderWidth: acknowledgedCount > 0 ? '2px' : '1px',
          }}
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: acknowledgedCount > 0 ? 'var(--brand-tint)' : 'var(--icon-chip-bg)',
              color: acknowledgedCount > 0 ? 'var(--brand-primary)' : 'var(--icon-accent)',
            }}
          >
            <Check size={24} strokeWidth={2.5} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>
              Acknowledged
            </p>
            <p
              className="text-[32px] font-bold leading-none mt-1 tabular-nums"
              style={{ color: acknowledgedCount > 0 ? 'var(--brand-primary)' : 'var(--text-primary)' }}
            >
              {acknowledgedCount}
            </p>
          </div>
        </div>

        <div className="cg-card p-5 flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--status-ack-bg)', color: 'var(--status-ack-fg)' }}
          >
            <CheckCheck size={24} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>
              Done today
            </p>
            <p className="text-[32px] font-bold leading-none mt-1 tabular-nums" style={{ color: 'var(--text-primary)' }}>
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
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: overdueCount > 0 ? 'var(--status-overdue-bg)' : 'var(--icon-chip-bg)',
              color: overdueCount > 0 ? 'var(--status-overdue-fg)' : 'var(--icon-accent)',
            }}
          >
            <AlertTriangle size={24} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>
              {t('caregiver.overdueLabel')}
            </p>
            <p
              className="text-[32px] font-bold leading-none mt-1 tabular-nums"
              style={{ color: overdueCount > 0 ? 'var(--status-overdue-fg)' : 'var(--text-primary)' }}
            >
              {overdueCount}
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
            {t('caregiver.queueTitle')}
          </h2>
          <span className="text-[15px]" style={{ color: 'var(--text-muted)' }}>
            {t('caregiver.escalationHint')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSimulateOverdue}
            className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] text-[15px]"
          >
            <Zap size={17} aria-hidden="true" />
            <span>{t('caregiver.simOverdueBtn')}</span>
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
            <span>{t('caregiver.skeletonBtn')}</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      ) : pendingQueue.length === 0 && acknowledgedQueue.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title={t('caregiver.emptyTitle')}
          description={t('caregiver.emptyDesc')}
          actionLabel={t('caregiver.emptyAction')}
          onAction={onSimulateOverdue}
        />
      ) : pendingQueue.length === 0 ? (
        <div
          className="rounded-2xl border p-4 flex items-center gap-3"
          style={{
            backgroundColor: 'var(--status-ack-bg)',
            borderColor: 'var(--status-ack-border)',
            color: 'var(--status-ack-fg)',
          }}
        >
          <CheckCircle2 size={22} className="shrink-0" aria-hidden="true" />
          <p className="text-[15.5px] font-semibold">
            No pending alerts. Tap <span className="font-bold">Mark Done</span> below once you have finished helping.
          </p>
        </div>
      ) : (
        <div className="space-y-4" aria-live="polite">
          {pendingQueue.map((req) => {
            const isEmergency = req.requestType === 'emergency'
            const level = req.escalationLevel || 0
            const isOverdue = isEmergency || level >= 2
            const isReminder = !isOverdue && level === 1
            const displayText = t(`requests.${req.requestType}.text`)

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

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusChip
                        t={t}
                        status={isOverdue ? 'overdue' : isReminder ? 'reminder' : 'pending'}
                        labelOverride={isEmergency ? t('status.urgent') : undefined}
                      />
                      <SourceBadge t={t} source={req.source} />
                      <span className="text-[15px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                        {req.room} • {formatClockTime(req.createdAt)} ({formatRelativeTime(req.createdAt)})
                      </span>
                    </div>

                    <h3
                      className="text-[22px] sm:text-[24px] font-bold leading-snug"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {displayText}
                    </h3>

                    {isOverdue && (
                      <p className="text-[15px] font-semibold" style={{ color: 'var(--status-overdue-fg)' }}>
                        {t('caregiver.overdueNotice')}
                      </p>
                    )}
                    {isReminder && !isOverdue && (
                      <p className="text-[15px] font-medium" style={{ color: 'var(--status-pending-fg)' }}>
                        {t('caregiver.reminderNotice')}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 md:flex-col lg:flex-row">
                    {speechEnabled && !muted && (
                      <button
                        type="button"
                        onClick={() => onSpeakText(displayText)}
                        aria-label={`${t('caregiver.readAloud')}: ${displayText}`}
                        title={t('caregiver.readAloud')}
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
                      <span>{t('caregiver.ackBtn')}</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Step 2: Acknowledged requests waiting to be marked Done */}
      {!isLoading && acknowledgedQueue.length > 0 && (
        <section className="space-y-4" aria-labelledby="acknowledged-queue-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <h2
                id="acknowledged-queue-heading"
                className="text-[20px] font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Acknowledged • Mark when done
              </h2>
              <span
                className="px-2.5 py-0.5 rounded-full text-[13px] font-bold tabular-nums"
                style={{
                  backgroundColor: 'var(--brand-tint)',
                  color: 'var(--brand-primary)',
                }}
              >
                {acknowledgedQueue.length}
              </span>
            </div>
            <span className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
              Click Mark Done once you have helped the patient
            </span>
          </div>

          <div className="space-y-3" aria-live="polite">
            {acknowledgedQueue.map((req) => {
              const displayText = t(`requests.${req.requestType}.text`)
              return (
                <article
                  key={req.id}
                  className="rounded-2xl border p-5 transition-all"
                  style={{
                    backgroundColor: 'var(--status-ack-bg)',
                    borderColor: 'var(--status-ack-border)',
                    borderLeftWidth: '6px',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--brand-primary)',
                        border: '1px solid var(--status-ack-border)',
                      }}
                    >
                      <GestureIcon type={req.requestType} size={34} />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusChip t={t} status="acknowledged" size="sm" />
                        <SourceBadge t={t} source={req.source} />
                        <span className="text-[14px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                          {req.room}
                          {req.acknowledgedAt ? ` • Ack at ${formatClockTime(req.acknowledgedAt)}` : ''}
                          {req.acknowledgedBy ? ` • ${req.acknowledgedBy}` : ''}
                        </span>
                      </div>
                      <h3
                        className="text-[20px] font-bold leading-snug"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {displayText}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {onUndoAcknowledge && (
                        <button
                          type="button"
                          onClick={() => onUndoAcknowledge(req.id)}
                          className="cg-btn-secondary inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[48px] text-[15px] whitespace-nowrap"
                          title="Move back to pending queue"
                        >
                          <RotateCcw size={16} aria-hidden="true" />
                          <span>Undo</span>
                        </button>
                      )}
                      {onComplete && (
                        <button
                          type="button"
                          onClick={() => onComplete(req.id)}
                          className="cg-btn-primary cg-icon-glow flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[48px] text-[16.5px] whitespace-nowrap"
                        >
                          <CheckCheck size={19} strokeWidth={2.5} aria-hidden="true" />
                          <span>Mark Done</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* Recently completed confirmation strip */}
      {!isLoading && recentDone.length > 0 && (
        <section className="cg-card-subtle p-4 space-y-3" aria-label="Recently completed requests">
          <div className="flex items-center justify-between gap-2">
            <h3
              className="text-[14px] font-bold uppercase tracking-[0.08em]"
              style={{ color: 'var(--text-secondary)' }}
            >
              Recently Done
            </h3>
            <span className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>
              Latest {recentDone.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {recentDone.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border px-3.5 py-2.5 flex items-center gap-2.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-default)',
                }}
              >
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--status-ack-bg)', color: 'var(--status-ack-fg)' }}
                >
                  <CheckCheck size={15} strokeWidth={2.4} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {t(`requests.${item.requestType}.text`)}
                  </p>
                  <p className="text-[12px] truncate" style={{ color: 'var(--text-muted)' }}>
                    Done • {formatClockTime(item.completedAt || item.acknowledgedAt || item.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div
        className="cg-card-subtle p-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          {t('caregiver.legendTitle')}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--border-strong)' }} />
          {t('caregiver.legendNormal')}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--status-pending-border)' }} />
          {t('caregiver.legendReminder')}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'var(--status-overdue-border)' }} />
          {t('caregiver.legendOverdue')}
        </span>
      </div>
    </div>
  )
}
