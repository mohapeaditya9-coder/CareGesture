import React, { useMemo, useState } from 'react'
import {
  Database,
  Download,
  Search,
  Users,
  Hand,
  FileText,
  UserCheck,
  HeartHandshake,
  HardDrive,
} from 'lucide-react'
import { StatusChip, SourceBadge } from '../components/StatusComponents'
import { formatDateTime, formatDuration } from '../data/mockData'

const STORAGE_KEY_ACCOUNTS = 'caregesture_accounts_v1'

const DEFAULT_ACCOUNTS = [
  {
    role: 'patient',
    id: 'PT-204',
    name: 'Asha Deshmukh',
    room: 'Room 204 • Bed A',
    ward: 'Ground Floor — Family Care',
  },
  {
    role: 'caregiver',
    id: 'CG-108',
    name: 'Priya Sharma',
    relationRole: 'family',
    shift: 'morning',
    assignedRooms: 'Rooms 201–208',
  },
]

function loadProfiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ACCOUNTS)
    const parsed = raw ? JSON.parse(raw) : []
    const map = new Map()
    for (const acc of [...DEFAULT_ACCOUNTS, ...(Array.isArray(parsed) ? parsed : [])]) {
      if (acc?.id) map.set(String(acc.id).toUpperCase(), acc)
    }
    return Array.from(map.values())
  } catch {
    return DEFAULT_ACCOUNTS
  }
}

/**
 * DatabaseView — Structured Care Records & Local Prototype Database Explorer
 * Displays combined queue + history records, saved Patient/Caregiver profiles,
 * and active gesture mappings with search and CSV export.
 */
export function DatabaseView({ queue, history, gestures, onExportCsv, t }) {
  const [activeTab, setActiveTab] = useState('records')
  const [query, setQuery] = useState('')

  const profiles = useMemo(() => loadProfiles(), [])

  const allRecords = useMemo(() => {
    const live = queue.map((r) => ({
      id: r.id,
      requestType: r.requestType,
      text: t(`requests.${r.requestType}.text`),
      source: r.source,
      status: r.requestType === 'emergency' ? 'overdue' : r.escalationLevel >= 2 ? 'overdue' : r.escalationLevel === 1 ? 'reminder' : 'pending',
      room: r.room,
      createdAt: r.createdAt,
      responseTimeSec: null,
      table: 'live_queue',
    }))
    const archived = history.map((h) => ({
      id: h.id,
      requestType: h.requestType,
      text: t(`requests.${h.requestType}.text`),
      source: h.source,
      status: h.status || 'acknowledged',
      room: h.room,
      createdAt: h.createdAt,
      responseTimeSec: h.responseTimeSec,
      table: 'request_history',
    }))
    return [...live, ...archived].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [queue, history, t])

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allRecords
    return allRecords.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.text.toLowerCase().includes(q) ||
        r.room.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.table.toLowerCase().includes(q)
    )
  }, [allRecords, query])

  const filteredProfiles = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return profiles
    return profiles.filter(
      (p) =>
        String(p.id || '').toLowerCase().includes(q) ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.role || '').toLowerCase().includes(q) ||
        String(p.room || p.assignedRooms || '').toLowerCase().includes(q)
    )
  }, [profiles, query])

  const summaryStats = [
    { label: 'Total Records', value: allRecords.length, Icon: FileText },
    { label: 'Live Queue Rows', value: queue.length, Icon: Database },
    { label: 'Saved Profiles', value: profiles.length, Icon: Users },
    { label: 'Gesture Mappings', value: gestures.length, Icon: Hand },
  ]

  const tabs = [
    { id: 'records', label: `Requests (${allRecords.length})`, Icon: FileText },
    { id: 'profiles', label: `Profiles (${profiles.length})`, Icon: Users },
    { id: 'gestures', label: `Gestures (${gestures.length})`, Icon: Hand },
  ]

  return (
    <div className="space-y-6">
      {/* Prototype storage indicator */}
      <div
        className="cg-card-subtle px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13.5px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        <span className="inline-flex items-center gap-2 font-medium">
          <HardDrive size={16} className="shrink-0" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
          <span>
            Browser prototype storage (<code className="px-1.5 py-0.5 rounded text-[12px] font-mono bg-white/60 dark:bg-black/20">localStorage</code> + session). Connect your backend API to persist records.
          </span>
        </span>
        <button
          type="button"
          onClick={() => onExportCsv(history)}
          className="cg-btn-primary inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-[13.5px] whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Download size={15} aria-hidden="true" />
          <span>{t('history.exportCsv')}</span>
        </button>
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Database summary">
        {summaryStats.map(({ label, value, Icon }) => (
          <div key={label} className="cg-card p-4 sm:p-5 flex items-center gap-3.5">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
            >
              <Icon size={21} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold truncate" style={{ color: 'var(--text-muted)' }}>
                {label}
              </p>
              <p className="cg-display text-[26px] font-extrabold leading-tight tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {value}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Tabs + Search Bar */}
      <div className="cg-card overflow-hidden">
        <div
          className="p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <div
            className="inline-flex rounded-xl p-1 border self-start"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
            role="tablist"
            aria-label="Database tables"
          >
            {tabs.map(({ id, label, Icon }) => {
              const active = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13.5px] font-semibold transition-all whitespace-nowrap"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                    color: active ? 'var(--brand-primary)' : 'var(--text-secondary)',
                    boxShadow: active ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              )
            })}
          </div>

          {activeTab !== 'gestures' && (
            <div className="relative w-full sm:w-72">
              <label htmlFor="db-search" className="sr-only">Search database records</label>
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
                aria-hidden="true"
              />
              <input
                id="db-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID, room, request..."
                className="w-full pl-9 pr-3.5 py-2 min-h-[42px] rounded-xl border text-[14px]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}
        </div>

        {/* Records Table */}
        {activeTab === 'records' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr
                  className="border-b text-[12px] uppercase tracking-wider font-bold"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <th className="py-3 px-4">Record ID</th>
                  <th className="py-3 px-4">Request</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Room</th>
                  <th className="py-3 px-4">Table</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Reply</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
                {filteredRecords.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[var(--bg-subtle)]/60"
                    style={{ borderColor: 'var(--border-default)' }}
                  >
                    <td className="py-3 px-4 font-mono text-[12.5px] whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                      {row.id}
                    </td>
                    <td className="py-3 px-4 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {row.text}
                    </td>
                    <td className="py-3 px-4">
                      <SourceBadge t={t} source={row.source} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusChip t={t} size="sm" status={row.status} />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                      {row.room}
                    </td>
                    <td className="py-3 px-4">
                      <code
                        className="px-2 py-0.5 rounded-md text-[12px] font-semibold"
                        style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
                      >
                        {row.table}
                      </code>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                      {formatDateTime(row.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                      {typeof row.responseTimeSec === 'number' ? formatDuration(row.responseTimeSec) : '—'}
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center" style={{ color: 'var(--text-muted)' }}>
                      No matching records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Saved Profiles Table */}
        {activeTab === 'profiles' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr
                  className="border-b text-[12px] uppercase tracking-wider font-bold"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Room / Assignment</th>
                  <th className="py-3 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
                {filteredProfiles.map((p) => (
                  <tr key={`${p.role}-${p.id}`} className="hover:bg-[var(--bg-subtle)]/60">
                    <td className="py-3 px-4 font-mono text-[13px] font-bold" style={{ color: 'var(--brand-primary)' }}>
                      {p.id}
                    </td>
                    <td className="py-3 px-4 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {p.name}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12.5px] font-semibold border"
                        style={{
                          backgroundColor: 'var(--brand-tint)',
                          borderColor: 'var(--border-default)',
                          color: 'var(--brand-primary)',
                        }}
                      >
                        {p.role === 'patient' ? <UserCheck size={13} aria-hidden="true" /> : <HeartHandshake size={13} aria-hidden="true" />}
                        <span className="capitalize">{p.role}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4" style={{ color: 'var(--text-secondary)' }}>
                      {p.role === 'patient' ? p.room : p.assignedRooms}
                    </td>
                    <td className="py-3 px-4 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                      {p.role === 'patient' ? p.ward || '—' : p.shift ? `Shift: ${p.shift}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Gesture Mappings Table */}
        {activeTab === 'gestures' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr
                  className="border-b text-[12px] uppercase tracking-wider font-bold"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <th className="py-3 px-4">Gesture ID</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Mapped Request</th>
                  <th className="py-3 px-4">Quick Button</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
                {gestures.map((g) => (
                  <tr key={g.id} className="hover:bg-[var(--bg-subtle)]/60">
                    <td className="py-3 px-4 font-mono text-[13px]" style={{ color: 'var(--text-muted)' }}>
                      {g.id}
                    </td>
                    <td className="py-3 px-4 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {t(`gestures.${g.id}.name`)}
                    </td>
                    <td className="py-3 px-4" style={{ color: 'var(--text-secondary)' }}>
                      {t(`requests.${g.mappedRequestId}.text`)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[12px] font-bold"
                        style={{
                          backgroundColor: g.activeForManual ? 'var(--status-ack-bg)' : 'var(--status-neutral-bg)',
                          color: g.activeForManual ? 'var(--status-ack-fg)' : 'var(--status-neutral-fg)',
                        }}
                      >
                        {g.activeForManual ? 'Enabled' : 'Neutral'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
