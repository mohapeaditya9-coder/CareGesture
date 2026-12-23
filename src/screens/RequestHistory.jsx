import React, { useMemo, useState } from 'react'
import {
  Search,
  Download,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Filter,
  RotateCcw,
  History,
} from 'lucide-react'
import { GestureIcon } from '../components/GestureIcons'
import { StatusChip, SourceBadge, EmptyState } from '../components/StatusComponents'
import {
  REQUEST_TYPES,
  formatDateTime,
  formatDuration,
} from '../data/mockData'

/**
 * Screen 3: Request History
 * --------------------------------------------------------------------------
 * Filterable, searchable, sortable log of completed and escalated requests.
 * Collapses cleanly into stacked cards on mobile viewports (< 768px).
 *
 * BACKEND_HOOK: Replace `history` prop filtering/sorting with paginated
 * GET /api/history?status=&type=&range=&q= queries and server-side CSV export.
 */
export function RequestHistory({ history, onExportCsv }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [dateRange, setDateRange] = useState('all')
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', dir: 'desc' })

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'text' || key === 'source' ? 'asc' : 'desc' }
    )
  }

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown size={15} className="opacity-55" aria-hidden="true" />
    return sortConfig.dir === 'asc' ? (
      <ArrowUp size={15} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
    ) : (
      <ArrowDown size={15} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
    )
  }

  const filteredAndSorted = useMemo(() => {
    const now = Date.now()
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

    return history
      .filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter) return false
        if (typeFilter !== 'all' && item.requestType !== typeFilter) return false
        if (dateRange !== 'all') {
          const ts = new Date(item.createdAt).getTime()
          if (dateRange === 'today' && ts < startOfToday.getTime()) return false
          if (dateRange === '7d' && now - ts > 7 * 24 * 60 * 60 * 1000) return false
          if (dateRange === '30d' && now - ts > 30 * 24 * 60 * 60 * 1000) return false
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase()
          return (
            item.text.toLowerCase().includes(q) ||
            item.source.toLowerCase().includes(q) ||
            item.requestType.toLowerCase().includes(q) ||
            item.room.toLowerCase().includes(q)
          )
        }
        return true
      })
      .sort((a, b) => {
        const dir = sortConfig.dir === 'asc' ? 1 : -1
        switch (sortConfig.key) {
          case 'text':
            return a.text.localeCompare(b.text) * dir
          case 'source':
            return a.source.localeCompare(b.source) * dir
          case 'acknowledgedAt':
            return (new Date(a.acknowledgedAt).getTime() - new Date(b.acknowledgedAt).getTime()) * dir
          case 'responseTimeSec':
            return ((a.responseTimeSec || 0) - (b.responseTimeSec || 0)) * dir
          case 'createdAt':
          default:
            return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir
        }
      })
  }, [history, search, statusFilter, typeFilter, dateRange, sortConfig])

  const hasActiveFilters =
    search.trim() !== '' || statusFilter !== 'all' || typeFilter !== 'all' || dateRange !== 'all'

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('all')
    setTypeFilter('all')
    setDateRange('all')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Request History
          </h1>
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            Review past requests, sources, and caregiver response times.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onExportCsv(filteredAndSorted)}
          className="cg-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[52px] text-[17px] self-start sm:self-auto"
        >
          <Download size={19} aria-hidden="true" />
          <span>Export as CSV</span>
        </button>
      </div>

      {/* Filters toolbar */}
      <section className="cg-card p-4 sm:p-5 space-y-4" aria-label="Filter request history">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-3">
          {/* Search */}
          <div className="xl:col-span-4 relative">
            <label htmlFor="history-search" className="sr-only">
              Search requests
            </label>
            <Search
              size={19}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <input
              id="history-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search requests or source..."
              className="w-full pl-11 pr-4 py-2.5 min-h-[50px] rounded-xl border text-[16px]"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-default)',
              }}
            />
          </div>

          {/* Status filter */}
          <div className="xl:col-span-3">
            <label htmlFor="history-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="history-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[50px] rounded-xl border text-[16px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-default)',
              }}
            >
              <option value="all">All statuses</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="overdue">Escalated / Overdue</option>
            </select>
          </div>

          {/* Type filter */}
          <div className="xl:col-span-3">
            <label htmlFor="history-type" className="sr-only">
              Filter by request type
            </label>
            <select
              id="history-type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[50px] rounded-xl border text-[16px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-default)',
              }}
            >
              <option value="all">All request types</option>
              {REQUEST_TYPES.filter((t) => t.id !== 'neutral').map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date range */}
          <div className="xl:col-span-2">
            <label htmlFor="history-date" className="sr-only">
              Filter by date range
            </label>
            <select
              id="history-date"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[50px] rounded-xl border text-[16px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-default)',
              }}
            >
              <option value="all">All dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[15px]" style={{ color: 'var(--text-secondary)' }}>
          <span className="inline-flex items-center gap-1.5">
            <Filter size={16} aria-hidden="true" />
            Showing <strong style={{ color: 'var(--text-primary)' }}>{filteredAndSorted.length}</strong> of{' '}
            {history.length} mock records
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-[15px] min-h-[40px]"
              style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Results: Desktop Table / Mobile Stacked Cards */}
      {filteredAndSorted.length === 0 ? (
        <EmptyState
          icon={History}
          title="No matching requests"
          description="Try clearing a filter or searching with another keyword."
          actionLabel="Reset filters"
          onAction={resetFilters}
        />
      ) : (
        <>
          {/* Tablet & Desktop Table */}
          <div className="hidden md:block cg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className="border-b text-[15px] font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <th className="py-4 px-5">
                      <button
                        type="button"
                        onClick={() => toggleSort('text')}
                        className="inline-flex items-center gap-1.5 hover:opacity-80 font-semibold"
                      >
                        Request {renderSortIcon('text')}
                      </button>
                    </th>
                    <th className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('source')}
                        className="inline-flex items-center gap-1.5 hover:opacity-80 font-semibold"
                      >
                        Source {renderSortIcon('source')}
                      </button>
                    </th>
                    <th className="py-4 px-4">Status</th>
                    <th className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('createdAt')}
                        className="inline-flex items-center gap-1.5 hover:opacity-80 font-semibold"
                      >
                        Created {renderSortIcon('createdAt')}
                      </button>
                    </th>
                    <th className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('acknowledgedAt')}
                        className="inline-flex items-center gap-1.5 hover:opacity-80 font-semibold"
                      >
                        Acknowledged {renderSortIcon('acknowledgedAt')}
                      </button>
                    </th>
                    <th className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('responseTimeSec')}
                        className="inline-flex items-center gap-1.5 hover:opacity-80 font-semibold"
                      >
                        Response time {renderSortIcon('responseTimeSec')}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSorted.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b last:border-b-0 transition-colors hover:bg-[var(--bg-subtle)]"
                      style={{ borderColor: 'var(--border-default)' }}
                    >
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                            style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
                          >
                            <GestureIcon type={item.requestType} size={24} />
                          </div>
                          <div>
                            <p className="text-[17px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                              {item.text}
                            </p>
                            <p className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
                              {item.room}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <SourceBadge source={item.source} />
                      </td>
                      <td className="py-4 px-4">
                        <StatusChip
                          size="sm"
                          status={item.status === 'overdue' ? 'overdue' : 'acknowledged'}
                          labelOverride={item.status === 'overdue' ? 'Was Overdue' : 'Acknowledged'}
                        />
                      </td>
                      <td className="py-4 px-4 text-[16px] whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                        {formatDateTime(item.createdAt)}
                      </td>
                      <td className="py-4 px-4 text-[16px] whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                        {formatDateTime(item.acknowledgedAt)}
                      </td>
                      <td
                        className="py-4 px-5 text-right text-[17px] font-semibold tabular-nums whitespace-nowrap"
                        style={{
                          color:
                            item.status === 'overdue'
                              ? 'var(--status-overdue-fg)'
                              : 'var(--text-primary)',
                        }}
                      >
                        {formatDuration(item.responseTimeSec)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-3">
            {filteredAndSorted.map((item) => (
              <article key={item.id} className="cg-card p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
                  >
                    <GestureIcon type={item.requestType} size={28} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[18px] font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {item.text}
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <SourceBadge source={item.source} />
                      <StatusChip
                        size="sm"
                        status={item.status === 'overdue' ? 'overdue' : 'acknowledged'}
                        labelOverride={item.status === 'overdue' ? 'Was Overdue' : 'Acknowledged'}
                      />
                    </div>
                  </div>
                </div>
                <dl
                  className="grid grid-cols-2 gap-2 pt-3 border-t text-[15px]"
                  style={{ borderColor: 'var(--border-default)' }}
                >
                  <div>
                    <dt style={{ color: 'var(--text-muted)' }}>Created</dt>
                    <dd className="font-medium" style={{ color: 'var(--text-primary)' }}>
                      {formatDateTime(item.createdAt)}
                    </dd>
                  </div>
                  <div>
                    <dt style={{ color: 'var(--text-muted)' }}>Response time</dt>
                    <dd
                      className="font-semibold tabular-nums"
                      style={{
                        color:
                          item.status === 'overdue' ? 'var(--status-overdue-fg)' : 'var(--text-primary)',
                      }}
                    >
                      {formatDuration(item.responseTimeSec)}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
