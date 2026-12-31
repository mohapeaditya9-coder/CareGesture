import React from 'react'
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Sparkles,
  HeartPulse,
  Hand,
} from 'lucide-react'
import { formatRelativeTime } from '../data/mockData'

const WEEKLY_COMFORT = [
  { day: 'Mon', score: 68 },
  { day: 'Tue', score: 72 },
  { day: 'Wed', score: 75 },
  { day: 'Thu', score: 79 },
  { day: 'Fri', score: 82 },
  { day: 'Sat', score: 85 },
  { day: 'Sun', score: 88 },
]

/**
 * PatientStatusHeroCard — Displayed inside the dark-green live net hero when
 * viewing the Patient screen. Shows live status, comfort score gauge, and key
 * recovery/care progress indicators at a glance.
 */
export function PatientStatusHeroCard({
  patientName = 'Asha Deshmukh',
  patientId = 'PT-204',
  room = 'Room 204 • Bed A',
  pendingCount = 0,
  overdueCount = 0,
  avgResponseSec = 42,
  todayRequests = 5,
}) {
  const isUrgent = overdueCount > 0
  const isWaiting = !isUrgent && pendingCount > 0
  const comfortScore = isUrgent ? 62 : isWaiting ? 78 : 88
  const improvementDelta = '+8%'

  const statusMeta = isUrgent
    ? { label: 'Needs urgent attention', footer: 'Active alert awaiting caregiver reply', bg: 'rgba(220, 38, 38, 0.28)', border: 'rgba(252, 165, 165, 0.55)', dot: '#f87171', Icon: AlertTriangle }
    : isWaiting
      ? { label: 'Waiting for caregiver', footer: 'Request sent — waiting for check-in', bg: 'rgba(217, 130, 11, 0.26)', border: 'rgba(252, 211, 77, 0.5)', dot: '#fbbf24', Icon: Clock }
      : { label: 'Resting comfortably', footer: 'Recovery trend: steadily improving', bg: 'rgba(16, 185, 129, 0.24)', border: 'rgba(110, 231, 183, 0.45)', dot: '#34d399', Icon: CheckCircle2 }

  const r = 34
  const circ = 2 * Math.PI * r
  const offset = circ - (comfortScore / 100) * circ

  return (
    <div
      className="w-full max-w-[500px] rounded-[24px] p-4 sm:p-5 lg:p-6 backdrop-blur-md text-white space-y-4"
      style={{
        backgroundColor: 'rgba(4, 34, 24, 0.62)',
        border: '1px solid rgba(167, 243, 208, 0.26)',
        boxShadow: '0 22px 54px rgba(2, 22, 15, 0.36)',
      }}
    >
      {/* Top row: Patient identity + live status pill */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-emerald-200/85">
            Patient Status • {patientId}
          </p>
          <p className="cg-display text-[19px] font-extrabold text-white truncate">
            {patientName}
          </p>
          <p className="text-[12.5px] text-emerald-100/75 truncate">{room}</p>
        </div>

        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold shrink-0"
          style={{
            backgroundColor: statusMeta.bg,
            border: `1px solid ${statusMeta.border}`,
            color: '#ffffff',
          }}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: statusMeta.dot }}
            aria-hidden="true"
          />
          <span>{statusMeta.label}</span>
        </span>
      </div>

      {/* Middle row: Comfort Score ring + Improvement breakdown */}
      <div className="flex items-center gap-3 sm:gap-4 pt-1">
        <div className="relative w-[78px] h-[78px] sm:w-[84px] sm:h-[84px] shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90" aria-hidden="true">
            <circle
              cx="42"
              cy="42"
              r={r}
              fill="none"
              stroke="rgba(167, 243, 208, 0.2)"
              strokeWidth="7"
            />
            <circle
              cx="42"
              cy="42"
              r={r}
              fill="none"
              stroke={isUrgent ? '#f87171' : isWaiting ? '#fbbf24' : '#34d399'}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
            <span className="cg-display text-[20px] font-extrabold text-white tabular-nums">
              {comfortScore}%
            </span>
            <span className="text-[9.5px] font-semibold uppercase tracking-wide text-emerald-200/80 mt-0.5">
              Comfort
            </span>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-2 gap-2.5">
          <div
            className="rounded-xl px-3 py-2"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(167, 243, 208, 0.16)' }}
          >
            <p className="text-[11px] text-emerald-100/75 flex items-center gap-1">
              <TrendingUp size={12} className="text-emerald-300" aria-hidden="true" />
              <span>Improvement</span>
            </p>
            <p className="cg-display text-[17px] font-extrabold text-white tabular-nums mt-0.5">
              {improvementDelta}
              <span className="text-[10.5px] font-medium text-emerald-200 ml-1">wk</span>
            </p>
          </div>

          <div
            className="rounded-xl px-3 py-2"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(167, 243, 208, 0.16)' }}
          >
            <p className="text-[11px] text-emerald-100/75 flex items-center gap-1">
              <Hand size={12} className="text-emerald-300" aria-hidden="true" />
              <span>Gesture Ease</span>
            </p>
            <p className="cg-display text-[17px] font-extrabold text-white tabular-nums mt-0.5">
              92%
            </p>
          </div>

          <div
            className="rounded-xl px-3 py-2"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(167, 243, 208, 0.16)' }}
          >
            <p className="text-[11px] text-emerald-100/75">Today Check-ins</p>
            <p className="cg-display text-[17px] font-extrabold text-white tabular-nums mt-0.5">
              {todayRequests}
            </p>
          </div>

          <div
            className="rounded-xl px-3 py-2"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(167, 243, 208, 0.16)' }}
          >
            <p className="text-[11px] text-emerald-100/75">Avg Reply</p>
            <p className="cg-display text-[17px] font-extrabold text-white tabular-nums mt-0.5">
              {avgResponseSec}
              <span className="text-[11px] font-medium text-emerald-200 ml-0.5">s</span>
            </p>
          </div>
        </div>
      </div>

      {/* Subtle footer note */}
      <div className="flex items-center justify-between text-[11.5px] text-emerald-100/75 pt-1 border-t border-emerald-200/15">
        <span className="inline-flex items-center gap-1">
          <HeartPulse size={13} className="text-emerald-300" aria-hidden="true" />
          <span>{statusMeta.footer}</span>
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10.5px] font-semibold">
          sample data
        </span>
      </div>
    </div>
  )
}

/**
 * PatientImprovementSection — Shows a 7-day comfort/improvement chart,
 * progress milestones, and recent care check-ins right on the Patient screen.
 */
export function PatientImprovementSection({ queue = [], history = [], t }) {
  const chartW = 360
  const chartH = 112
  const padX = 24
  const padTop = 16
  const padBot = 24
  const minVal = 55
  const maxVal = 100

  const points = WEEKLY_COMFORT.map((d, i) => {
    const x = padX + (i * (chartW - padX * 2)) / (WEEKLY_COMFORT.length - 1)
    const y = padTop + ((maxVal - d.score) / (maxVal - minVal)) * (chartH - padTop - padBot)
    return { ...d, x, y }
  })

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(chartH - padBot).toFixed(1)} L ${points[0].x.toFixed(1)} ${(chartH - padBot).toFixed(1)} Z`

  const recentItems = [
    ...queue.slice(0, 2).map((q) => ({
      id: q.id,
      text: t(`requests.${q.requestType}.text`),
      time: formatRelativeTime(q.createdAt),
      done: false,
      urgent: q.requestType === 'emergency' || (q.escalationLevel || 0) >= 2,
    })),
    ...history.slice(0, 3).map((h) => ({
      id: h.id,
      text: t(`requests.${h.requestType}.text`),
      time: formatRelativeTime(h.createdAt),
      done: true,
      urgent: false,
    })),
  ].slice(0, 4)

  const milestones = [
    { label: 'Comfort level', pct: 88, note: '+8% vs last week' },
    { label: 'Gesture accuracy & ease', pct: 92, note: 'Smooth recognition' },
    { label: 'Timely caregiver responses', pct: 84, note: 'Goal: 90%' },
  ]

  return (
    <section
      className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      aria-label="Patient status and weekly improvement"
    >
      {/* 7-day comfort improvement sparkline chart */}
      <div className="lg:col-span-5 cg-card p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="cg-display text-[17px] font-extrabold" style={{ color: 'var(--text-primary)' }}>
              7-Day Comfort & Improvement
            </h2>
            <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
              Steady upward recovery trend across this week
            </p>
          </div>
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-bold shrink-0"
            style={{ backgroundColor: 'var(--status-ack-bg)', color: 'var(--status-ack-fg)' }}
          >
            <TrendingUp size={13} aria-hidden="true" />
            <span>+20 pts</span>
          </span>
        </div>

        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="7-day comfort score trend increasing from 68 percent on Monday to 88 percent on Sunday"
        >
          <defs>
            <linearGradient id="cgComfortGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {/* subtle guide lines */}
          {[60, 75, 90].map((v) => {
            const y = padTop + ((maxVal - v) / (maxVal - minVal)) * (chartH - padTop - padBot)
            return (
              <line
                key={v}
                x1={padX}
                x2={chartW - padX}
                y1={y}
                y2={y}
                stroke="var(--border-default)"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            )
          })}
          <path d={areaPath} fill="url(#cgComfortGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="var(--brand-primary)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {points.map((p, idx) => (
            <g key={p.day}>
              <circle
                cx={p.x}
                cy={p.y}
                r={idx === points.length - 1 ? 4.5 : 3.2}
                fill={idx === points.length - 1 ? '#10b981' : 'var(--bg-surface)'}
                stroke="var(--brand-primary)"
                strokeWidth="2"
              />
              <text
                x={p.x}
                y={chartH - 5}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill="var(--text-muted)"
              >
                {p.day}
              </text>
            </g>
          ))}
        </svg>

        <div className="flex items-center justify-between text-[12px]" style={{ color: 'var(--text-muted)' }}>
          <span>Mon: 68% → Today: 88%</span>
          <span className="inline-flex items-center gap-1 font-semibold">
            <Sparkles size={11} aria-hidden="true" />
            sample data
          </span>
        </div>
      </div>

      {/* Progress bars */}
      <div className="lg:col-span-4 cg-card p-5 space-y-4">
        <div>
          <h2 className="cg-display text-[17px] font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Improvement Progress
          </h2>
          <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
            Daily comfort and communication milestones
          </p>
        </div>

        <div className="space-y-3.5">
          {milestones.map((item) => (
            <div key={item.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-[13px]">
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {item.label}
                </span>
                <span className="font-bold tabular-nums" style={{ color: 'var(--brand-primary)' }}>
                  {item.pct}%
                </span>
              </div>
              <div
                className="w-full h-2.5 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
                role="progressbar"
                aria-valuenow={item.pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={item.label}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${item.pct}%`,
                    background: 'linear-gradient(90deg, #064e3b 0%, #10b981 100%)',
                  }}
                />
              </div>
              <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Care Check-ins */}
      <div className="lg:col-span-3 cg-card p-5 space-y-3">
        <h2 className="cg-display text-[17px] font-extrabold" style={{ color: 'var(--text-primary)' }}>
          Recent Care Log
        </h2>

        <div className="space-y-2.5">
          {recentItems.length === 0 ? (
            <p className="text-[13.5px]" style={{ color: 'var(--text-muted)' }}>
              No requests logged yet today.
            </p>
          ) : (
            recentItems.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-2.5 rounded-xl p-2.5 border"
                style={{
                  backgroundColor: entry.urgent ? 'var(--status-overdue-bg)' : 'var(--bg-subtle)',
                  borderColor: entry.urgent ? 'var(--status-overdue-border)' : 'var(--border-default)',
                }}
              >
                <span className="mt-0.5 shrink-0">
                  {entry.done ? (
                    <CheckCircle2 size={15} style={{ color: 'var(--status-ack-fg)' }} aria-hidden="true" />
                  ) : entry.urgent ? (
                    <AlertTriangle size={15} style={{ color: 'var(--status-overdue-fg)' }} aria-hidden="true" />
                  ) : (
                    <Clock size={15} style={{ color: 'var(--status-pending-fg)' }} aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold leading-snug truncate" style={{ color: 'var(--text-primary)' }}>
                    {entry.text}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {entry.done ? 'Acknowledged' : entry.urgent ? 'Needs attention' : 'Pending'} • {entry.time}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
