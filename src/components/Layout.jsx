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
  Globe,
  LogOut,
  Heart,
} from 'lucide-react'
import { LANGUAGES } from '../data/translations'

export const NAV_ITEMS = [
  { id: 'patient', labelKey: 'nav.patient', fullLabelKey: 'nav.patientFull', Icon: Hand },
  { id: 'family', labelKey: 'nav.family', fullLabelKey: 'nav.familyFull', Icon: Heart },
  { id: 'caregiver', labelKey: 'nav.caregiver', fullLabelKey: 'nav.caregiverFull', Icon: Bell },
  { id: 'history', labelKey: 'nav.history', fullLabelKey: 'nav.historyFull', Icon: History },
  { id: 'studio', labelKey: 'nav.studio', fullLabelKey: 'nav.studioFull', Icon: SlidersHorizontal },
  { id: 'results', labelKey: 'nav.results', fullLabelKey: 'nav.resultsFull', Icon: BarChart3 },
]

export function Layout({
  activeScreen,
  onNavigate,
  role,
  onRoleChange,
  theme,
  onToggleTheme,
  lang,
  onChangeLang,
  t,
  pendingCount,
  overdueCount,
  onOpenCalibration,
  onOpenDemoHelp,
  session,
  onSignOut,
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
              {t('brand.name')}
            </p>
            <p className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>
              {t('brand.subtitle')}
            </p>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map(({ id, fullLabelKey, Icon }) => {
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
                <span className="flex-1 truncate">{t(fullLabelKey)}</span>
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
              <span className="truncate">{t('nav.calibration')}</span>
            </button>
          </div>
        </nav>

        {/* Active user card + calm disclaimer */}
        <div className="p-4 border-t space-y-3" style={{ borderColor: 'var(--border-default)' }}>
          {session && (
            <div className="cg-card-subtle p-3 space-y-2">
              <div className="min-w-0">
                <p className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                  {session.role === 'patient' ? t('nav.patient') : t('nav.caregiver')} • {session.id}
                </p>
                <p className="text-[15px] font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                  {session.name}
                </p>
                <p className="text-[13px] truncate" style={{ color: 'var(--text-secondary)' }}>
                  {session.role === 'patient' ? session.room : session.assignedRooms}
                </p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[14px] font-semibold border transition-colors hover:bg-[var(--brand-tint)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  borderColor: 'var(--border-default)',
                }}
              >
                <LogOut size={15} aria-hidden="true" />
                <span>{t('nav.signOut')}</span>
              </button>
            </div>
          )}
          <div className="cg-card-subtle p-3 text-[13px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
            {t('brand.sidebarDisclaimer')}{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{t('brand.notEmergencies')}</strong>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
        <header
          className="sticky top-0 z-30 border-b px-3 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-2 sm:gap-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          {/* Mobile Brand */}
          <div className="flex items-center gap-2 lg:hidden min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-primary-fg)' }}
            >
              <Hand size={20} strokeWidth={2.2} aria-hidden="true" />
            </div>
            <span className="text-[17px] font-bold truncate hidden sm:inline" style={{ color: 'var(--text-primary)' }}>
              {t('brand.name')}
            </span>
          </div>

          {/* Desktop active profile badge */}
          <div className="hidden lg:flex items-center gap-2.5 min-w-0">
            <span
              className="px-3.5 py-1.5 rounded-full text-[14px] font-semibold truncate"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
            >
              {session
                ? session.role === 'patient'
                  ? `${session.name} • ${session.id} • ${session.room}`
                  : `${session.name} • ${session.id} • ${session.assignedRooms}`
                : t('brand.roomBadge')}
            </span>
          </div>

          {/* Right controls: Language selector, Role switch, Theme toggle, Help */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Language switcher */}
            <div
              className="relative inline-flex items-center rounded-xl border min-h-[44px]"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
              }}
            >
              <Globe
                size={16}
                className="ml-2.5 shrink-0 pointer-events-none"
                style={{ color: 'var(--brand-primary)' }}
                aria-hidden="true"
              />
              <label htmlFor="cg-lang-select" className="sr-only">
                {t('nav.languageLabel')}
              </label>
              <select
                id="cg-lang-select"
                value={lang}
                onChange={(e) => onChangeLang(e.target.value)}
                aria-label={t('nav.languageLabel')}
                className="bg-transparent pl-1.5 pr-2 py-2 text-[14px] sm:text-[15px] font-semibold cursor-pointer min-h-[42px] focus:outline-none"
                style={{ color: 'var(--text-primary)' }}
              >
                {LANGUAGES.map((l) => (
                  <option
                    key={l.code}
                    value={l.code}
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {l.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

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
                aria-label={t('nav.patient')}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[14px] sm:text-[15px] font-semibold min-h-[36px] transition-colors"
                style={{
                  backgroundColor: role === 'patient' ? 'var(--bg-surface)' : 'transparent',
                  color: role === 'patient' ? 'var(--brand-primary)' : 'var(--text-secondary)',
                  boxShadow: role === 'patient' ? 'var(--shadow-card)' : 'none',
                }}
              >
                <UserCheck size={16} aria-hidden="true" />
                <span className="hidden md:inline">{t('nav.patient')}</span>
              </button>
              <button
                type="button"
                onClick={() => onRoleChange('caregiver')}
                aria-pressed={role === 'caregiver'}
                aria-label={t('nav.caregiver')}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[14px] sm:text-[15px] font-semibold min-h-[36px] transition-colors"
                style={{
                  backgroundColor: role === 'caregiver' ? 'var(--bg-surface)' : 'transparent',
                  color: role === 'caregiver' ? 'var(--brand-primary)' : 'var(--text-secondary)',
                  boxShadow: role === 'caregiver' ? 'var(--shadow-card)' : 'none',
                }}
              >
                <HeartHandshake size={16} aria-hidden="true" />
                <span className="hidden md:inline">{t('nav.caregiver')}</span>
              </button>
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t('nav.lightTheme') : t('nav.darkTheme')}
              title={theme === 'dark' ? t('nav.lightTheme') : t('nav.darkTheme')}
              className="cg-btn-secondary w-11 h-11 flex items-center justify-center shrink-0"
            >
              {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>

            {/* Demo info / help button */}
            <button
              type="button"
              onClick={onOpenDemoHelp}
              aria-label={t('nav.aboutTitle')}
              title={t('nav.aboutTitle')}
              className="hidden sm:flex cg-btn-secondary w-11 h-11 items-center justify-center shrink-0"
            >
              <HelpCircle size={20} aria-hidden="true" />
            </button>

            {/* Mobile/Tablet switch user button */}
            {session && (
              <button
                type="button"
                onClick={onSignOut}
                aria-label={t('nav.signOut')}
                title={t('nav.signOut')}
                className="lg:hidden cg-btn-secondary w-11 h-11 flex items-center justify-center shrink-0"
              >
                <LogOut size={19} aria-hidden="true" />
              </button>
            )}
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
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t grid grid-cols-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
          boxShadow: '0 -2px 12px rgba(16, 42, 51, 0.08)',
        }}
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map(({ id, labelKey, Icon }) => {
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
              <span className="truncate max-w-full">{t(labelKey)}</span>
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
