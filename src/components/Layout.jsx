import React, { useEffect, useRef, useState } from 'react'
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
  Home,
  LogIn,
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

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'U'
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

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
  const [accountOpen, setAccountOpen] = useState(false)
  const accountMenuRef = useRef(null)

  // Close Google-style account menu on outside click or Escape key
  useEffect(() => {
    if (!accountOpen) return
    const handleClickOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountOpen(false)
      }
    }
    const handleKey = (e) => {
      if (e.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKey)
    }
  }, [accountOpen])

  const firstName = session?.name ? session.name.trim().split(/\s+/)[0] : ''
  const initials = getInitials(session?.name)

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-[264px] shrink-0 border-r sticky top-0 h-screen"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
        aria-label="Primary navigation"
      >
        <div className="p-6 flex items-center gap-3 border-b" style={{ borderColor: 'var(--border-default)' }}>
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--logo-bg)', color: '#ffffff' }}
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
                <span className="cg-icon-badge w-8 h-8">
                  <Icon size={18} strokeWidth={active ? 2.4 : 2.1} aria-hidden="true" />
                </span>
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
              <span className="cg-icon-badge w-8 h-8">
                <Sparkles size={17} strokeWidth={2.1} aria-hidden="true" />
              </span>
              <span className="truncate">{t('nav.calibration')}</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t" style={{ borderColor: 'var(--border-default)' }}>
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
            backgroundColor: 'var(--header-bg)',
            borderColor: 'var(--border-strong)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Left: Logo + CareGesture name + warm Welcome greeting */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-2 lg:hidden shrink-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--logo-bg)', color: '#ffffff' }}
              >
                <Hand size={20} strokeWidth={2.2} aria-hidden="true" />
              </div>
              <span
                className="text-[17px] font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {t('brand.name')}
              </span>
            </div>

            {session ? (
              <div className="min-w-0 pl-1 sm:pl-2 lg:pl-0 border-l lg:border-l-0" style={{ borderColor: 'var(--border-strong)' }}>
                <p
                  className="text-[14px] sm:text-[18px] font-bold leading-tight truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {t('nav.welcomeUser', { name: firstName })}
                </p>
                <p
                  className="hidden sm:block text-[13px] font-medium truncate"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {session.id} • {session.role === 'patient' ? session.room : session.assignedRooms}
                </p>
              </div>
            ) : (
              <span
                className="hidden sm:inline-flex px-3 py-1 rounded-full text-[14px] font-semibold"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
              >
                {t('brand.roomBadge')}
              </span>
            )}
          </div>

          {/* Right controls: Language, Role switch, Theme, Help, Google-style account avatar */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Language switcher */}
            <div
              className="relative inline-flex items-center rounded-xl border min-h-[42px]"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
              }}
            >
              <span className="cg-icon-badge w-7 h-7 ml-1.5" aria-hidden="true">
                <Globe size={15} />
              </span>
              <label htmlFor="cg-lang-select" className="sr-only">
                {t('nav.languageLabel')}
              </label>
              <select
                id="cg-lang-select"
                value={lang}
                onChange={(e) => onChangeLang(e.target.value)}
                aria-label={t('nav.languageLabel')}
                className="bg-transparent pl-1 pr-1.5 py-2 text-[13px] sm:text-[15px] font-semibold cursor-pointer min-h-[40px] focus:outline-none"
                style={{ color: 'var(--text-primary)' }}
              >
                {LANGUAGES.map((l) => (
                  <option
                    key={l.code}
                    value={l.code}
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                  >
                    {l.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Role switch */}
            <div
              className="hidden sm:inline-flex rounded-xl p-1 border"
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
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[14px] font-semibold min-h-[34px] transition-colors"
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
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[14px] font-semibold min-h-[34px] transition-colors"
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
              className="cg-btn-secondary w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0"
            >
              {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
            </button>

            {/* Demo info / help */}
            <button
              type="button"
              onClick={onOpenDemoHelp}
              aria-label={t('nav.aboutTitle')}
              title={t('nav.aboutTitle')}
              className="hidden md:flex cg-btn-secondary w-11 h-11 items-center justify-center shrink-0"
            >
              <HelpCircle size={20} aria-hidden="true" />
            </button>

            {/* Google-style circular Account Avatar & dropdown OR Sign in button */}
            {session ? (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  aria-label={`${t('nav.signedInAs')} ${session.name}`}
                  className="inline-flex items-center gap-2 pl-1 pr-1 sm:pr-3 py-1 rounded-full border transition-all hover:shadow-sm min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--brand-tint)',
                    borderColor: accountOpen ? 'var(--brand-primary)' : 'var(--border-default)',
                  }}
                >
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[15px] font-bold shrink-0"
                    style={{
                      backgroundColor:
                        session.role === 'caregiver' ? 'var(--brand-secondary)' : 'var(--brand-primary)',
                      color: '#ffffff',
                    }}
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                  <span
                    className="hidden xl:inline text-[15px] font-semibold max-w-[130px] truncate"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {firstName}
                  </span>
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-[300px] max-w-[90vw] rounded-2xl border p-4 space-y-4 z-50"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-default)',
                      boxShadow: 'var(--shadow-elevated)',
                    }}
                  >
                    <p className="text-[12px] font-semibold uppercase tracking-wider text-center" style={{ color: 'var(--text-muted)' }}>
                      {t('nav.signedInAs')}
                    </p>

                    <div className="flex flex-col items-center text-center gap-2 pb-3 border-b" style={{ borderColor: 'var(--border-default)' }}>
                      <div
                        className="w-16 h-16 rounded-full flex items-center justify-center text-[24px] font-bold"
                        style={{
                          backgroundColor:
                            session.role === 'caregiver' ? 'var(--brand-secondary)' : 'var(--brand-primary)',
                          color: '#ffffff',
                        }}
                        aria-hidden="true"
                      >
                        {initials}
                      </div>
                      <div>
                        <p className="text-[19px] font-bold" style={{ color: 'var(--text-primary)' }}>
                          {session.name}
                        </p>
                        <p className="text-[14px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                          {session.role === 'patient' ? t('nav.patient') : t('nav.caregiver')} • {session.id}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                      <p className="flex items-center gap-2">
                        <Home size={15} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                        <span>{session.role === 'patient' ? session.room : session.assignedRooms}</span>
                      </p>
                      {session.role === 'patient' && session.ward && (
                        <p className="pl-6 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                          {session.ward}
                        </p>
                      )}
                      {session.role === 'caregiver' && session.shift && (
                        <p className="pl-6 text-[13px] capitalize" style={{ color: 'var(--text-muted)' }}>
                          {t('login.shift')}: {session.shift}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false)
                        onSignOut()
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[46px] rounded-xl font-semibold text-[15px] border transition-colors hover:bg-[var(--brand-tint)]"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        borderColor: 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <LogOut size={17} aria-hidden="true" />
                      <span>{t('nav.signOut')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignOut}
                className="cg-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-[14px] sm:text-[15px] whitespace-nowrap"
              >
                <LogIn size={16} aria-hidden="true" />
                <span>{t('nav.signIn')}</span>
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
          boxShadow: '0 -2px 12px rgba(28, 46, 33, 0.08)',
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
              className="relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 min-h-[64px] text-[11px] sm:text-[12px] font-semibold"
              style={{
                color: active ? 'var(--brand-primary)' : 'var(--text-secondary)',
                backgroundColor: active ? 'var(--brand-tint)' : 'transparent',
              }}
            >
              <span className="cg-icon-badge w-7 h-7">
                <Icon size={16} strokeWidth={active ? 2.4 : 2.1} aria-hidden="true" />
              </span>
              <span className="truncate max-w-full">{t(labelKey)}</span>
              {showBadge && (
                <span
                  className="absolute top-1.5 right-2 min-w-[19px] h-5 px-1 rounded-full text-[11px] font-bold flex items-center justify-center"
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
