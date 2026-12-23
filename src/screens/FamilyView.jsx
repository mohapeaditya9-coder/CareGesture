import React, { useMemo, useState } from 'react'
import {
  Heart,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  Home,
  Phone,
  Sparkles,
  MessageCircleHeart,
} from 'lucide-react'
import { GestureIcon } from '../components/GestureIcons'
import { StatusChip, SourceBadge } from '../components/StatusComponents'
import { formatClockTime, formatDuration, formatRelativeTime } from '../data/mockData'

/**
 * FamilyView — Warm Current Patient Status & Family Connection Screen
 * --------------------------------------------------------------------------
 * Gives family members a calm, reassuring snapshot of how their loved one is
 * doing right now, derived live from the request queue & history.
 *
 * BACKEND_HOOK: Subscribe to real-time patient status updates (Firestore,
 * WebSocket, or FastAPI SSE) and persist family reassurance notes server-side.
 */
export function FamilyView({
  session,
  queue,
  history,
  familyNotes,
  onSendFamilyNote,
  t,
  tick,
}) {
  const [noteInput, setNoteInput] = useState('')

  // Patient display profile (falls back to friendly demo profile if signed in as caregiver)
  const patient =
    session?.role === 'patient'
      ? session
      : {
          name: 'Asha Deshmukh',
          id: 'PT-204',
          room: 'Room 204 • Bed A',
          ward: 'Ground Floor — Family Care',
          familyContact: 'Rohan (Son) • Demo note',
        }

  const activeEmergency = queue.find((r) => r.requestType === 'emergency')
  const latestPending = useMemo(() => {
    if (!queue.length) return null
    return [...queue].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0]
  }, [queue])

  // Derive warm live mood status
  const statusKind = activeEmergency
    ? 'emergency'
    : queue.length > 0
      ? 'waiting'
      : 'comfortable'

  // Today's request count & average caregiver response time
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const todayHistory = history.filter((h) => new Date(h.createdAt).getTime() >= startOfToday.getTime())
  const requestsToday = queue.length + todayHistory.length

  const avgResponseSec = useMemo(() => {
    const valid = history.filter((h) => typeof h.responseTimeSec === 'number')
    if (!valid.length) return null
    return Math.round(valid.reduce((sum, h) => sum + h.responseTimeSec, 0) / valid.length)
  }, [history])

  // Combined live timeline (active queue + recent history, newest first)
  const timeline = useMemo(() => {
    const pendingItems = queue.map((r) => ({
      id: r.id,
      requestType: r.requestType,
      source: r.source,
      timestamp: r.createdAt,
      status: r.requestType === 'emergency' ? 'urgent' : r.escalationLevel >= 2 ? 'overdue' : r.escalationLevel === 1 ? 'reminder' : 'pending',
      responseTimeSec: null,
    }))
    const pastItems = history.slice(0, 5).map((h) => ({
      id: h.id,
      requestType: h.requestType,
      source: h.source,
      timestamp: h.createdAt,
      status: h.status === 'overdue' ? 'wasOverdue' : 'acknowledged',
      responseTimeSec: h.responseTimeSec,
    }))
    return [...pendingItems, ...pastItems]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 6)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, history, tick])

  const handleSubmitNote = (e) => {
    e.preventDefault()
    if (!noteInput.trim()) return
    onSendFamilyNote(noteInput.trim())
    setNoteInput('')
  }

  const quickPresets = [
    t('family.preset1'),
    t('family.preset2'),
    t('family.preset3'),
  ]

  const bannerStyles =
    statusKind === 'emergency'
      ? {
          bg: 'var(--status-overdue-bg)',
          border: 'var(--status-overdue-border)',
          fg: 'var(--status-overdue-fg)',
          Icon: AlertTriangle,
          title: t('family.statusUrgentTitle'),
          desc: t('family.statusUrgentDesc'),
        }
      : statusKind === 'waiting'
        ? {
            bg: 'var(--status-pending-bg)',
            border: 'var(--status-pending-border)',
            fg: 'var(--status-pending-fg)',
            Icon: Clock,
            title: t('family.statusWaitingTitle'),
            desc: t('family.statusWaitingDesc', {
              request: t(`requests.${latestPending.requestType}.text`),
              time: formatRelativeTime(latestPending.createdAt),
            }),
          }
        : {
            bg: 'var(--status-ack-bg)',
            border: 'var(--status-ack-border)',
            fg: 'var(--status-ack-fg)',
            Icon: CheckCircle2,
            title: t('family.statusComfortTitle'),
            desc: t('family.statusComfortDesc'),
          }

  const BannerIcon = bannerStyles.Icon

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {t('family.title')}
          </h1>
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            {t('family.subtitle')}
          </p>
        </div>

        <span
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[15px] font-semibold self-start sm:self-auto"
          style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
        >
          <Home size={17} aria-hidden="true" />
          <span>
            {patient.name} • {patient.id} • {patient.room}
          </span>
        </span>
      </div>

      {/* Live Reassuring Patient Status Hero Card */}
      <section
        className={`rounded-2xl border-2 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 ${
          statusKind === 'emergency' ? 'cg-overdue-pulse' : ''
        }`}
        style={{
          backgroundColor: bannerStyles.bg,
          borderColor: bannerStyles.border,
          boxShadow: 'var(--shadow-card)',
        }}
        role="status"
        aria-live="polite"
      >
        <div
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--bg-surface)', color: bannerStyles.fg, border: `1px solid ${bannerStyles.border}` }}
        >
          <BannerIcon size={38} strokeWidth={2.2} aria-hidden="true" />
        </div>
        <div className="flex-1 space-y-1.5">
          <p className="text-[24px] sm:text-[28px] font-bold leading-tight" style={{ color: bannerStyles.fg }}>
            {bannerStyles.title}
          </p>
          <p className="text-[18px]" style={{ color: 'var(--text-primary)' }}>
            {bannerStyles.desc}
          </p>
          <p className="text-[15px] flex flex-wrap items-center gap-x-4 gap-y-1 pt-1" style={{ color: 'var(--text-secondary)' }}>
            {patient.ward && <span>{patient.ward}</span>}
            {patient.familyContact && (
              <span className="inline-flex items-center gap-1.5">
                <Phone size={15} aria-hidden="true" />
                {patient.familyContact}
              </span>
            )}
          </p>
        </div>
      </section>

      {/* 3 Gentle Family Snapshot Tiles */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-label={t('family.title')}>
        <div className="cg-card p-5 space-y-1.5">
          <p className="text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t('family.pendingNow')}
          </p>
          <p className="text-[34px] font-bold leading-none tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {queue.length}
          </p>
          <p className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
            {t('family.pendingNowHint')}
          </p>
        </div>

        <div className="cg-card p-5 space-y-1.5">
          <p className="text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t('family.requestsToday')}
          </p>
          <p className="text-[34px] font-bold leading-none tabular-nums" style={{ color: 'var(--brand-primary)' }}>
            {requestsToday}
          </p>
          <p className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
            {t('family.requestsTodayHint')}
          </p>
        </div>

        <div className="cg-card p-5 space-y-1.5">
          <p className="text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t('family.avgResponse')}
          </p>
          <p className="text-[34px] font-bold leading-none tabular-nums" style={{ color: 'var(--brand-secondary)' }}>
            {avgResponseSec != null ? formatDuration(avgResponseSec) : '—'}
          </p>
          <p className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
            {t('family.avgResponseHint')}
          </p>
        </div>
      </section>

      {/* Main Split: Warm Timeline + Send a Family Note */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Recent Updates Timeline */}
        <section className="xl:col-span-7 cg-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Heart size={21} style={{ color: 'var(--brand-secondary)' }} aria-hidden="true" />
            <h2 className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('family.timelineTitle')}
            </h2>
          </div>

          <div className="space-y-3">
            {timeline.map((item) => {
              const chipStatus =
                item.status === 'urgent' || item.status === 'overdue' || item.status === 'wasOverdue'
                  ? 'overdue'
                  : item.status === 'reminder'
                    ? 'reminder'
                    : item.status === 'pending'
                      ? 'pending'
                      : 'acknowledged'
              const labelOverride =
                item.status === 'urgent'
                  ? t('status.urgent')
                  : item.status === 'wasOverdue'
                    ? t('status.wasOverdue')
                    : undefined

              return (
                <article
                  key={item.id}
                  className="p-4 rounded-2xl border flex items-start gap-3.5"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-default)',
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color:
                        item.requestType === 'emergency'
                          ? 'var(--status-overdue-fg)'
                          : 'var(--brand-primary)',
                    }}
                  >
                    <GestureIcon type={item.requestType} size={28} />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusChip t={t} size="sm" status={chipStatus} labelOverride={labelOverride} />
                      <SourceBadge t={t} source={item.source} />
                      <span className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
                        {formatClockTime(item.timestamp)} ({formatRelativeTime(item.timestamp)})
                      </span>
                    </div>
                    <p className="text-[17px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {t(`requests.${item.requestType}.text`)}
                    </p>
                    {item.responseTimeSec != null && (
                      <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                        {t('family.respondedIn', { time: formatDuration(item.responseTimeSec) })}
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* Send a Warm Note to the Patient */}
        <section className="xl:col-span-5 cg-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <MessageCircleHeart size={22} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
            <div>
              <h2 className="text-[22px] font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
                {t('family.noteTitle')}
              </h2>
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                {t('family.noteDesc')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onSendFamilyNote(preset)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[14px] font-semibold border transition-colors hover:bg-[var(--brand-tint)]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              >
                <Sparkles size={14} style={{ color: 'var(--brand-secondary)' }} aria-hidden="true" />
                <span>{preset}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmitNote} className="space-y-3">
            <label htmlFor="family-note-input" className="sr-only">
              {t('family.notePlaceholder')}
            </label>
            <textarea
              id="family-note-input"
              rows={3}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={t('family.notePlaceholder')}
              className="w-full px-4 py-3 rounded-xl border text-[16px] resize-none"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-default)',
              }}
            />
            <button
              type="submit"
              disabled={!noteInput.trim()}
              className="cg-btn-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[52px] text-[17px]"
            >
              <Send size={18} aria-hidden="true" />
              <span>{t('family.sendNoteBtn')}</span>
            </button>
          </form>

          {familyNotes.length > 0 && (
            <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--border-default)' }}>
              <p className="text-[14px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                {t('family.recentNotes')}
              </p>
              {familyNotes.slice(0, 3).map((note) => (
                <div
                  key={note.id}
                  className="p-3.5 rounded-xl border text-[15px]"
                  style={{
                    backgroundColor: 'var(--brand-tint)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <p className="font-medium">“{note.text}”</p>
                  <p className="text-[13px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {note.from} • {formatRelativeTime(note.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <footer className="text-center pt-1 pb-2">
        <p className="text-[15px] font-medium" style={{ color: 'var(--text-muted)' }}>
          {t('common.footerDisclaimer')}
        </p>
      </footer>
    </div>
  )
}
