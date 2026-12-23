import React from 'react'
import {
  Hand,
  Bell,
  History,
  SlidersHorizontal,
  BarChart3,
  Sun,
  Moon,
  Sparkles,
  UserCheck,
  HeartHandshake,
  HelpCircle,
} from 'lucide-react'

export const NAV_ITEMS = [
  { id: 'patient', label: 'Patient', fullLabel: 'Patient View', Icon: Hand },
  { id: 'caregiver', label: 'Caregiver', fullLabel: 'Caregiver Queue', Icon: Bell },
  { id: 'history', label: 'History', fullLabel: 'Request History', Icon: History },
  { id: 'studio', label: 'Studio', fullLabel: 'Gesture Studio', Icon: SlidersHorizontal },
  { id: 'results', label: 'Results', fullLabel: 'Model Results', Icon: BarChart3 },
]

export function Layout({
  activeScreen,
  onNavigate,
  role,
  onRoleChange,
  theme,
  onToggleTheme,
  pendingCount,
  overdueCount,
  onOpenCalibration,
  onOpenDemoHelp,
  children,
}) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ backgroundColor: 'var(--bg-page)' }}>
      {/* Desktop Left Sidebar */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-[264px] shrink-0 border-r sticky top-0 h-screen"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
        aria-label="Primary navigation"
      >
        {/* Brand */}
        <div className="p-6 flex items-center gap-3 border-b" style={{ borderColor: 'var(--border-default)' }}>
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-primary-fg)' }}
          >
            <Hand size={24} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div>
            <p className="text-[20px] font-bold leading-tight tracking-tight" style={{ color: 'var(--text-primary)' }}>
              CareGesture
            </p>
            <p className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>
              Communication Prototype
            </p>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map(({ id, fullLabel, Icon }) => {
            const active = activeScreen === id
            const showBadge = id === 'caregiver' && pendingCount > 0
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={active ? 'page' : undefined}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-[17px] font-semibold min-h-[52px] text-left transition-colors"
                style={{
                  backgroundColor: active ? 'var(--brand-tint)' : 'transparent',
                  color: active ? 'var(--brand-primary)' : 'var(--text-secondary)',
                }}
              >
                <Icon size={21} strokeWidth={active ? 2.3 : 2} aria-hidden="true" />
                <span className="flex-1 truncate">{fullLabel}</span>
                {showBadge && (
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[13px] font-bold"
                    style={{
                      backgroundColor:
                        overdueCount > 0 ? 'var(--status-overdue-bg)' : 'var(--status-pending-bg)',
                      color:
                        overdueCount > 0 ? 'var(--status-overdue-fg)' : 'var(--status-pending-fg)',
                    }}
                    aria-label={`${pendingCount} pending requests`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            )
          })}

          <div className="pt-4 mt-4 border-t" style={{ borderColor: 'var(--border-default)' }}>
            <button
              type="button"
              onClick={onOpenCalibration}
              aria-current={activeScreen === 'calibration' ? 'page' : undefined}
              className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-[16px] font-semibold min-h-[50px] text-left transition-colors"
              style={{
                backgroundColor: activeScreen === 'calibration' ? 'var(--brand-tint)' : 'transparent',
                color: activeScreen === 'calibration' ? 'var(--brand-primary)' : 'var(--text-secondary)',
              }}
            >
              <Sparkles size={20} strokeWidth={2} aria-hidden="true" />
              <span>Calibration Wizard</span>
            </button>
          </div>
        </nav>

        {/* Bottom calm disclaimer card */}
        <div className="p-4 border-t" style={{ borderColor: 'var(--border-default)' }}>
          <div className="cg-card-subtle p-3.5 text-[13px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
            Basic communication prototype only. <strong style={{ color: 'var(--text-primary)' }}>Not for emergencies.</strong>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
        <header
          className="sticky top-0 z-30 border-b px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          {/* Mobile Brand */}
          <div className="flex items-center gap-2.5 lg:hidden min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-primary-fg)' }}
            >
              <Hand size={20} strokeWidth={2.2} aria-hidden="true" />
            </div>
            <span className="text-[18px] font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              CareGesture
            </span>
          </div>

          {/* Desktop subtle context */}
          <div className="hidden lg:flex items-center gap-2.5">
            <span
              className="px-3 py-1 rounded-full text-[14px] font-semibold"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
            >
              Room 204 • Prototype Mode
            </span>
          </div>

          {/* Right controls: Role switch, Theme toggle, Prototype states guide */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Role switch */}
            <div
              className="inline-flex rounded-xl p-1 border"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
              }}
              role="group"
              aria-label="Switch user role"
            >
              <button
                type="button"
                onClick={() => onRoleChange('patient')}
                aria-pressed={role === 'patient'}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[14px] sm:text-[15px] font-semibold min-h-[38px] transition-colors"
                style={{
                  backgroundColor: role === 'patient' ? 'var(--bg-surface)' : 'transparent',
                  color: role === 'patient' ? 'var(--brand-primary)' : 'var(--text-secondary)',
                  boxShadow: role === 'patient' ? 'var(--shadow-card)' : 'none',
                }}
              >
                <UserCheck size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Patient</span>
              </button>
              <button
                type="button"
                onClick={() => onRoleChange('caregiver')}
                aria-pressed={role === 'caregiver'}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[14px] sm:text-[15px] font-semibold min-h-[38px] transition-colors"
                style={{
                  backgroundColor: role === 'caregiver' ? 'var(--bg-surface)' : 'transparent',
                  color: role === 'caregiver' ? 'var(--brand-primary)' : 'var(--text-secondary)',
                  boxShadow: role === 'caregiver' ? 'var(--shadow-card)' : 'none',
                }}
              >
                <HeartHandshake size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Caregiver</span>
              </button>
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="cg-btn-secondary w-11 h-11 flex items-center justify-center shrink-0"
            >
              {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>

            {/* Demo info / help button */}
            <button
              type="button"
              onClick={onOpenDemoHelp}
              aria-label="About this prototype and backend hooks"
              title="About prototype & mock data"
              className="hidden sm:flex cg-btn-secondary w-11 h-11 items-center justify-center shrink-0"
            >
              <HelpCircle size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Main page content */}
        <main
          id="main-content"
          className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10 max-w-[1380px] w-full mx-auto"
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t grid grid-cols-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
          boxShadow: '0 -2px 12px rgba(16, 42, 51, 0.08)',
        }}
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeScreen === id
          const showBadge = id === 'caregiver' && pendingCount > 0
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 min-h-[64px] text-[12px] font-semibold"
              style={{
                color: active ? 'var(--brand-primary)' : 'var(--text-secondary)',
                backgroundColor: active ? 'var(--brand-tint)' : 'transparent',
              }}
            >
              <Icon size={21} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
              <span className="truncate max-w-full">{label}</span>
              {showBadge && (
                <span
                  className="absolute top-1.5 right-3 min-w-[20px] h-5 px-1 rounded-full text-[11px] font-bold flex items-center justify-center"
                  style={{
                    backgroundColor:
                      overdueCount > 0 ? 'var(--status-overdue-border)' : 'var(--status-pending-border)',
                    color: '#ffffff',
                  }}
                  aria-label={`${pendingCount} pending`}
                >
                  {pendingCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
