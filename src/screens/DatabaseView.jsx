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
  Pencil,
  Trash2,
  Save,
  RotateCcw,
} from 'lucide-react'
import { StatusChip, SourceBadge } from '../components/StatusComponents'
import { Modal } from '../components/ToastAndModal'
import { REQUEST_TYPES, formatDateTime, formatDuration } from '../data/mockData'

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
    if (raw === null) return DEFAULT_ACCOUNTS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : DEFAULT_ACCOUNTS
  } catch {
    return DEFAULT_ACCOUNTS
  }
}

function saveProfiles(profiles) {
  try {
    localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(profiles))
  } catch {
    // ignore storage errors
  }
}

/**
 * DatabaseView — Structured Care Records & Local Prototype Database Explorer
 * Supports Edit & Remove actions across Requests (live_queue + request_history),
 * Saved Profiles (localStorage), and Gesture Mappings.
 */
export function DatabaseView({
  queue,
  history,
  gestures,
  onExportCsv,
  onUpdateRecord,
  onRemoveRecord,
  onUpdateGesture,
  onRemoveGesture,
  onNotify,
  t,
}) {
  const [activeTab, setActiveTab] = useState('records')
  const [query, setQuery] = useState('')
  const [profiles, setProfiles] = useState(() => loadProfiles())

  // Edit modal state: { type: 'record' | 'profile' | 'gesture', data: object }
  const [editing, setEditing] = useState(null)
  // Delete confirm modal state: { type: 'record' | 'profile' | 'gesture', item: object, label: string }
  const [pendingDelete, setPendingDelete] = useState(null)

  const allRecords = useMemo(() => {
    const live = queue.map((r) => ({
      id: r.id,
      requestType: r.requestType,
      text: r.text || t(`requests.${r.requestType}.text`),
      source: r.source,
      status:
        r.requestType === 'emergency'
          ? 'overdue'
          : r.escalationLevel >= 2
            ? 'overdue'
            : r.escalationLevel === 1
              ? 'reminder'
              : 'pending',
      room: r.room,
      createdAt: r.createdAt,
      responseTimeSec: null,
      table: 'live_queue',
    }))
    const archived = history.map((h) => ({
      id: h.id,
      requestType: h.requestType,
      text: h.text || t(`requests.${h.requestType}.text`),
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

  const handleSaveEdit = (e) => {
    e.preventDefault()
    if (!editing) return

    if (editing.type === 'record') {
      onUpdateRecord?.(editing.data)
    } else if (editing.type === 'profile') {
      const updatedProfile = {
        ...editing.data,
        id: String(editing.data.id || '').trim(),
        name: String(editing.data.name || '').trim(),
      }
      if (!updatedProfile.id || !updatedProfile.name) return
      const next = profiles.map((p) =>
        p.id === editing.originalId && p.role === editing.originalRole ? updatedProfile : p
      )
      setProfiles(next)
      saveProfiles(next)
      onNotify?.(`Updated profile ${updatedProfile.id}`, 'success')
    } else if (editing.type === 'gesture') {
      onUpdateGesture?.({
        ...editing.data,
        name: String(editing.data.name || '').trim() || editing.data.id,
        requestText:
          String(editing.data.requestText || '').trim() ||
          t(`requests.${editing.data.mappedRequestId}.text`),
      })
    }
    setEditing(null)
  }

  const handleConfirmDelete = () => {
    if (!pendingDelete) return
    const { type, item } = pendingDelete

    if (type === 'record') {
      onRemoveRecord?.(item)
    } else if (type === 'profile') {
      const next = profiles.filter((p) => !(p.id === item.id && p.role === item.role))
      setProfiles(next)
      saveProfiles(next)
      onNotify?.(`Removed profile ${item.id}`, 'info')
    } else if (type === 'gesture') {
      onRemoveGesture?.(item)
    }
    setPendingDelete(null)
  }

  const handleRestoreDefaultProfiles = () => {
    setProfiles(DEFAULT_ACCOUNTS)
    saveProfiles(DEFAULT_ACCOUNTS)
    onNotify?.('Restored default demo profiles', 'info')
  }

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

  const inputStyle = {
    backgroundColor: 'var(--bg-subtle)',
    borderColor: 'var(--border-default)',
    color: 'var(--text-primary)',
  }

  const actionBtnBase =
    'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[12px] font-semibold transition-colors whitespace-nowrap'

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
            Browser prototype storage (
            <code className="px-1.5 py-0.5 rounded text-[12px] font-mono bg-white/60 dark:bg-black/20">
              localStorage
            </code>{' '}
            + session). Edit or remove rows directly below.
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
              <p
                className="cg-display text-[26px] font-extrabold leading-tight tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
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

          <div className="flex flex-wrap items-center gap-2">
            {activeTab === 'profiles' && profiles.length === 0 && (
              <button
                type="button"
                onClick={handleRestoreDefaultProfiles}
                className="cg-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-[13px]"
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Restore Demo Profiles</span>
              </button>
            )}
            {activeTab !== 'gestures' && (
              <div className="relative w-full sm:w-64">
                <label htmlFor="db-search" className="sr-only">
                  Search database records
                </label>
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
                  className="w-full pl-9 pr-3.5 py-2 min-h-[40px] rounded-xl border text-[13.5px]"
                  style={inputStyle}
                />
              </div>
            )}
          </div>
        </div>

        {/* Records Table */}
        {activeTab === 'records' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr
                  className="border-b text-[11.5px] uppercase tracking-wider font-bold"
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
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
                {filteredRecords.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[var(--bg-subtle)]/60"
                    style={{ borderColor: 'var(--border-default)' }}
                  >
                    <td className="py-3 px-4 font-mono text-[12px] whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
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
                        className="px-2 py-0.5 rounded-md text-[11.5px] font-semibold"
                        style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
                      >
                        {row.table}
                      </code>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
                      {formatDateTime(row.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                      {typeof row.responseTimeSec === 'number' ? formatDuration(row.responseTimeSec) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing({ type: 'record', data: { ...row } })}
                          className={`${actionBtnBase} hover:bg-[var(--brand-tint)]`}
                          style={{
                            borderColor: 'var(--border-default)',
                            color: 'var(--brand-primary)',
                            backgroundColor: 'var(--bg-surface)',
                          }}
                          aria-label={`Edit record ${row.id}`}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({ type: 'record', item: row, label: `record ${row.id}` })
                          }
                          className={`${actionBtnBase} hover:opacity-90`}
                          style={{
                            borderColor: 'var(--status-overdue-border)',
                            color: 'var(--status-overdue-fg)',
                            backgroundColor: 'var(--status-overdue-bg)',
                          }}
                          aria-label={`Remove record ${row.id}`}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-8 text-center" style={{ color: 'var(--text-muted)' }}>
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
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr
                  className="border-b text-[11.5px] uppercase tracking-wider font-bold"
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
                  <th className="py-3 px-4 text-right">Actions</th>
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
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold border"
                        style={{
                          backgroundColor: 'var(--brand-tint)',
                          borderColor: 'var(--border-default)',
                          color: 'var(--brand-primary)',
                        }}
                      >
                        {p.role === 'patient' ? (
                          <UserCheck size={13} aria-hidden="true" />
                        ) : (
                          <HeartHandshake size={13} aria-hidden="true" />
                        )}
                        <span className="capitalize">{p.role}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4" style={{ color: 'var(--text-secondary)' }}>
                      {p.role === 'patient' ? p.room : p.assignedRooms}
                    </td>
                    <td className="py-3 px-4 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                      {p.role === 'patient' ? p.ward || '—' : p.shift ? `Shift: ${p.shift}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              type: 'profile',
                              originalId: p.id,
                              originalRole: p.role,
                              data: { ...p },
                            })
                          }
                          className={`${actionBtnBase} hover:bg-[var(--brand-tint)]`}
                          style={{
                            borderColor: 'var(--border-default)',
                            color: 'var(--brand-primary)',
                            backgroundColor: 'var(--bg-surface)',
                          }}
                          aria-label={`Edit profile ${p.id}`}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({ type: 'profile', item: p, label: `profile ${p.name} (${p.id})` })
                          }
                          className={`${actionBtnBase} hover:opacity-90`}
                          style={{
                            borderColor: 'var(--status-overdue-border)',
                            color: 'var(--status-overdue-fg)',
                            backgroundColor: 'var(--status-overdue-bg)',
                          }}
                          aria-label={`Remove profile ${p.id}`}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredProfiles.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center" style={{ color: 'var(--text-muted)' }}>
                      No saved profiles found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Gesture Mappings Table */}
        {activeTab === 'gestures' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr
                  className="border-b text-[11.5px] uppercase tracking-wider font-bold"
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
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
                {gestures.map((g) => (
                  <tr key={g.id} className="hover:bg-[var(--bg-subtle)]/60">
                    <td className="py-3 px-4 font-mono text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
                      {g.id}
                    </td>
                    <td className="py-3 px-4 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {g.name || t(`gestures.${g.id}.name`)}
                    </td>
                    <td className="py-3 px-4" style={{ color: 'var(--text-secondary)' }}>
                      {g.requestText || t(`requests.${g.mappedRequestId}.text`)}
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
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing({ type: 'gesture', data: { ...g } })}
                          className={`${actionBtnBase} hover:bg-[var(--brand-tint)]`}
                          style={{
                            borderColor: 'var(--border-default)',
                            color: 'var(--brand-primary)',
                            backgroundColor: 'var(--bg-surface)',
                          }}
                          aria-label={`Edit gesture ${g.id}`}
                        >
                          <Pencil size={13} aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({
                              type: 'gesture',
                              item: g,
                              label: `gesture "${g.name || g.id}"`,
                            })
                          }
                          className={`${actionBtnBase} hover:opacity-90`}
                          style={{
                            borderColor: 'var(--status-overdue-border)',
                            color: 'var(--status-overdue-fg)',
                            backgroundColor: 'var(--status-overdue-bg)',
                          }}
                          aria-label={`Remove gesture ${g.id}`}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {gestures.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center" style={{ color: 'var(--text-muted)' }}>
                      No gestures configured. Visit Gesture Studio in the sidebar to reset defaults.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editing)}
        title={
          editing?.type === 'record'
            ? `Edit Request (${editing.data.id})`
            : editing?.type === 'profile'
              ? `Edit Profile (${editing.data.id})`
              : editing?.type === 'gesture'
                ? `Edit Gesture (${editing.data.id})`
                : 'Edit Entry'
        }
        onClose={() => setEditing(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="cg-btn-secondary px-4 py-2 min-h-[42px] text-[14px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="db-edit-form"
              className="cg-btn-primary inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] text-[14px]"
            >
              <Save size={15} aria-hidden="true" />
              <span>Save Changes</span>
            </button>
          </>
        }
      >
        {editing && (
          <form id="db-edit-form" onSubmit={handleSaveEdit} className="space-y-4">
            {editing.type === 'record' && (
              <>
                <div className="space-y-1">
                  <label htmlFor="edit-req-text" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Request Message
                  </label>
                  <input
                    id="edit-req-text"
                    type="text"
                    value={editing.data.text}
                    onChange={(e) =>
                      setEditing((prev) => ({ ...prev, data: { ...prev.data, text: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                    style={inputStyle}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label htmlFor="edit-req-type" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      Type
                    </label>
                    <select
                      id="edit-req-type"
                      value={editing.data.requestType}
                      onChange={(e) =>
                        setEditing((prev) => ({
                          ...prev,
                          data: { ...prev.data, requestType: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                      style={inputStyle}
                    >
                      {REQUEST_TYPES.filter((r) => r.id !== 'neutral').map((rt) => (
                        <option key={rt.id} value={rt.id}>
                          {rt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="edit-req-source" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      Source
                    </label>
                    <select
                      id="edit-req-source"
                      value={editing.data.source}
                      onChange={(e) =>
                        setEditing((prev) => ({
                          ...prev,
                          data: { ...prev.data, source: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                      style={inputStyle}
                    >
                      <option value="Gesture">Gesture</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="edit-req-status" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      Status
                    </label>
                    <select
                      id="edit-req-status"
                      value={editing.data.status}
                      onChange={(e) =>
                        setEditing((prev) => ({
                          ...prev,
                          data: { ...prev.data, status: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                      style={inputStyle}
                    >
                      {editing.data.table === 'live_queue' ? (
                        <>
                          <option value="pending">Pending</option>
                          <option value="reminder">Reminder</option>
                          <option value="overdue">Overdue</option>
                        </>
                      ) : (
                        <>
                          <option value="acknowledged">Acknowledged</option>
                          <option value="overdue">Was Overdue</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="edit-req-room" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      Room
                    </label>
                    <input
                      id="edit-req-room"
                      type="text"
                      value={editing.data.room}
                      onChange={(e) =>
                        setEditing((prev) => ({ ...prev, data: { ...prev.data, room: e.target.value } }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                      style={inputStyle}
                    />
                  </div>
                </div>
                {editing.data.table === 'request_history' && (
                  <div className="space-y-1">
                    <label htmlFor="edit-req-reply" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      Reply Time (seconds)
                    </label>
                    <input
                      id="edit-req-reply"
                      type="number"
                      min="0"
                      value={editing.data.responseTimeSec ?? ''}
                      onChange={(e) =>
                        setEditing((prev) => ({
                          ...prev,
                          data: { ...prev.data, responseTimeSec: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                      style={inputStyle}
                    />
                  </div>
                )}
              </>
            )}

            {editing.type === 'profile' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label htmlFor="edit-prof-id" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Profile ID
                  </label>
                  <input
                    id="edit-prof-id"
                    type="text"
                    required
                    value={editing.data.id}
                    onChange={(e) =>
                      setEditing((prev) => ({ ...prev, data: { ...prev.data, id: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                    style={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="edit-prof-name" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Full Name
                  </label>
                  <input
                    id="edit-prof-name"
                    type="text"
                    required
                    value={editing.data.name}
                    onChange={(e) =>
                      setEditing((prev) => ({ ...prev, data: { ...prev.data, name: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                    style={inputStyle}
                  />
                </div>
                {editing.data.role === 'patient' ? (
                  <>
                    <div className="space-y-1">
                      <label htmlFor="edit-prof-room" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        Room / Bed
                      </label>
                      <input
                        id="edit-prof-room"
                        type="text"
                        value={editing.data.room || ''}
                        onChange={(e) =>
                          setEditing((prev) => ({ ...prev, data: { ...prev.data, room: e.target.value } }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                        style={inputStyle}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="edit-prof-ward" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        Ward / Floor
                      </label>
                      <input
                        id="edit-prof-ward"
                        type="text"
                        value={editing.data.ward || ''}
                        onChange={(e) =>
                          setEditing((prev) => ({ ...prev, data: { ...prev.data, ward: e.target.value } }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                        style={inputStyle}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-1">
                      <label htmlFor="edit-prof-rooms" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        Assigned Rooms
                      </label>
                      <input
                        id="edit-prof-rooms"
                        type="text"
                        value={editing.data.assignedRooms || ''}
                        onChange={(e) =>
                          setEditing((prev) => ({
                            ...prev,
                            data: { ...prev.data, assignedRooms: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                        style={inputStyle}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="edit-prof-shift" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        Shift
                      </label>
                      <select
                        id="edit-prof-shift"
                        value={editing.data.shift || 'morning'}
                        onChange={(e) =>
                          setEditing((prev) => ({ ...prev, data: { ...prev.data, shift: e.target.value } }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                        style={inputStyle}
                      >
                        <option value="morning">Morning</option>
                        <option value="afternoon">Afternoon</option>
                        <option value="night">Night</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            )}

            {editing.type === 'gesture' && (
              <div className="space-y-3.5">
                <div className="space-y-1">
                  <label htmlFor="edit-gest-name" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Gesture Name
                  </label>
                  <input
                    id="edit-gest-name"
                    type="text"
                    required
                    value={editing.data.name || ''}
                    onChange={(e) =>
                      setEditing((prev) => ({ ...prev, data: { ...prev.data, name: e.target.value } }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                    style={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="edit-gest-map" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Mapped Request Type
                  </label>
                  <select
                    id="edit-gest-map"
                    value={editing.data.mappedRequestId}
                    onChange={(e) =>
                      setEditing((prev) => ({
                        ...prev,
                        data: { ...prev.data, mappedRequestId: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                    style={inputStyle}
                  >
                    {REQUEST_TYPES.map((rt) => (
                      <option key={rt.id} value={rt.id}>
                        {rt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="edit-gest-text" className="block text-[13.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Request Message
                  </label>
                  <input
                    id="edit-gest-text"
                    type="text"
                    value={editing.data.requestText || ''}
                    onChange={(e) =>
                      setEditing((prev) => ({
                        ...prev,
                        data: { ...prev.data, requestText: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border text-[14.5px]"
                    style={inputStyle}
                  />
                </div>
                <label className="inline-flex items-center gap-2.5 text-[14px] font-medium cursor-pointer" style={{ color: 'var(--text-primary)' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(editing.data.activeForManual)}
                    onChange={(e) =>
                      setEditing((prev) => ({
                        ...prev,
                        data: { ...prev.data, activeForManual: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 rounded"
                  />
                  <span>Show as Quick Button on Patient screen</span>
                </label>
              </div>
            )}
          </form>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(pendingDelete)}
        title="Confirm Removal"
        onClose={() => setPendingDelete(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="cg-btn-secondary px-4 py-2 min-h-[42px] text-[14px]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl font-bold text-[14px] text-white"
              style={{ backgroundColor: 'var(--status-overdue-border)' }}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Remove</span>
            </button>
          </>
        }
      >
        <p className="text-[15.5px]" style={{ color: 'var(--text-primary)' }}>
          Are you sure you want to remove <strong>{pendingDelete?.label}</strong> from the local CareGesture database?
        </p>
      </Modal>
    </div>
  )
}
