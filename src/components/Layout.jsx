import React, { useEffect, useRef, useState } from 'react'
import {
  Hand,
  Handshake,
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
  Zap,
} from 'lucide-react'
import { LANGUAGES } from '../data/translations'

export const NAV_ITEMS = [
  {
    id: 'patient',
    labelKey: 'nav.patient',
    fullLabelKey: 'nav.patientFull',
    Icon: Hand,
    iconColor: '#059669',
  },
  {
    id: 'family',
    labelKey: 'nav.family',
    fullLabelKey: 'nav.familyFull',
    Icon: Heart,
    iconColor: '#e11d48',
  },
  {
    id: 'caregiver',
    labelKey: 'nav.caregiver',
    fullLabelKey: 'nav.caregiverFull',
    Icon: Bell,
    iconColor: '#d97706',
  },
  {
    id: 'history',
    labelKey: 'nav.history',
    fullLabelKey: 'nav.historyFull',
    Icon: History,
    iconColor: '#4f46e5',
  },
  {
    id: 'studio',
    labelKey: 'nav.studio',
    fullLabelKey: 'nav.studioFull',
    Icon: SlidersHorizontal,
    iconColor: '#0d9488',
  },
  {
    id: 'results',
    labelKey: 'nav.results',
    fullLabelKey: 'nav.resultsFull',
    Icon: BarChart3,
    iconColor: '#16a34a',
  },
]

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'U'
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/**
 * Shared BrandLogo — Rounded dark-green gradient badge + two-tone bold wordmark
 * inspired by the reference header layout.
 */
export function BrandLogo({ brandName = 'CareGesture', onClick, subtitle }) {
  const isDefault = brandName === 'CareGesture'
  const firstPart = isDefault ? 'Care' : brandName
  const secondPart = isDefault ? 'Gesture' : ''

  const inner = (
    <>
      <span
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{
          background: 'var(--logo-bg)',
          color: '#ffffff',
          boxShadow: '0 6px 16px rgba(6, 78, 59, 0.25)',
        }}
      >
        <Handshake size={22} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="cg-display text-[21px] font-extrabold tracking-tight whitespace-nowrap">
          <span style={{ color: 'var(--wordmark-accent)' }}>{firstPart}</span>
          {secondPart && <span style={{ color: 'var(--wordmark-primary)' }}>{secondPart}</span>}
        </span>
        {subtitle && (
          <span
            className="text-[11px] font-medium mt-0.5 whitespace-nowrap"
            style={{ color: 'var(--text-muted)' }}
          >
            {subtitle}
          </span>
        )}
      </span>
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-2.5 shrink-0 text-left rounded-xl focus-visible:outline-offset-4"
      >
        {inner}
      </button>
    )
  }

  return <div className="flex items-center gap-2.5 shrink-0">{inner}</div>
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
  hero = null,
  children,
}) {
  const [accountOpen, setAccountOpen] = useState(false)
  const accountMenuRef = useRef(null)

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
    <div className="min-h-screen flex flex-col">
      {/* Crisp white top navigation bar matching reference layout */}
      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: 'var(--header-bg)',
          borderColor: 'var(--header-border)',
          boxShadow: 'var(--shadow-header)',
        }}
      >
        <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-5 h-[70px] flex items-center justify-between gap-2">
          {/* Left: Brand logo */}
          <BrandLogo brandName={t('brand.name')} onClick={() => onNavigate('patient')} />

          {/* Center: Horizontal pill navigation items with colorful icons */}
          <nav
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map(({ id, labelKey, fullLabelKey, Icon, iconColor }) => {
              const active = activeScreen === id
              const showBadge = id === 'caregiver' && pendingCount > 0
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-current={active ? 'page' : undefined}
                  title={t(fullLabelKey)}
                  className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-[13.5px] xl:text-[14px] min-h-[40px] whitespace-nowrap transition-all"
                  style={{
                    backgroundColor: active ? 'var(--brand-tint)' : 'transparent',
                    color: active ? 'var(--brand-primary)' : 'var(--text-primary)',
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  <Icon
                    size={15}
                    strokeWidth={active ? 2.4 : 2.1}
                    style={{ color: active ? 'var(--brand-primary)' : iconColor }}
                    aria-hidden="true"
                  />
                  <span>{t(labelKey)}</span>
                  {showBadge && (
                    <span
                      className="px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none"
                      style={{
                        backgroundColor:
                          overdueCount > 0 ? 'var(--status-overdue-bg)' : 'var(--status-pending-bg)',
                        color:
                          overdueCount > 0 ? 'var(--status-overdue-fg)' : 'var(--status-pending-fg)',
                        border: `1px solid ${overdueCount > 0 ? 'var(--status-overdue-border)' : 'var(--status-pending-border)'}`,
                      }}
                      aria-label={`${pendingCount} pending requests`}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right controls: Language, Theme toggle, Help, Account, Dark-green pill CTA */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Language switcher */}
            <div
              className="relative inline-flex items-center rounded-xl border min-h-[40px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
              }}
            >
              <Globe
                size={15}
                className="ml-2 shrink-0"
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
                className="bg-transparent pl-1 pr-2 py-1.5 text-[13px] font-semibold cursor-pointer min-h-[38px] focus:outline-none"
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

            {/* Theme toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t('nav.lightTheme') : t('nav.darkTheme')}
              title={theme === 'dark' ? t('nav.lightTheme') : t('nav.darkTheme')}
              className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors hover:bg-[var(--brand-tint)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            </button>

            {/* Demo info / help */}
            <button
              type="button"
              onClick={onOpenDemoHelp}
              aria-label={t('nav.aboutTitle')}
              title={t('nav.aboutTitle')}
              className="hidden sm:flex w-10 h-10 rounded-xl border items-center justify-center shrink-0 transition-colors hover:bg-[var(--brand-tint)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              <HelpCircle size={17} aria-hidden="true" />
            </button>

            {/* Account avatar dropdown */}
            {session ? (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  aria-label={`${t('nav.signedInAs')} ${session.name}`}
                  className="inline-flex items-center gap-2 p-1 2xl:pr-2.5 rounded-full border transition-all min-h-[40px]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: accountOpen ? 'var(--brand-primary)' : 'var(--border-default)',
                  }}
                >
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0"
                    style={{
                      background:
                        session.role === 'caregiver'
                          ? 'linear-gradient(135deg, #0f7652 0%, #10b981 100%)'
                          : 'var(--logo-bg)',
                      color: '#ffffff',
                    }}
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                  <span
                    className="hidden 2xl:inline text-[13px] font-semibold max-w-[90px] truncate"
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
                    <p
                      className="text-[12px] font-semibold uppercase tracking-wider text-center"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {t('nav.signedInAs')}
                    </p>

                    <div
                      className="flex flex-col items-center text-center gap-2 pb-3 border-b"
                      style={{ borderColor: 'var(--border-default)' }}
                    >
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center text-[22px] font-bold"
                        style={{
                          background: 'var(--logo-bg)',
                          color: '#ffffff',
                        }}
                        aria-hidden="true"
                      >
                        {initials}
                      </div>
                      <div>
                        <p className="text-[17px] font-bold" style={{ color: 'var(--text-primary)' }}>
                          {session.name}
                        </p>
                        <p className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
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

                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountOpen(false)
                          onRoleChange(session.role === 'patient' ? 'caregiver' : 'patient')
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] rounded-xl font-semibold text-[14px] border transition-colors hover:bg-[var(--brand-tint)]"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          borderColor: 'var(--border-default)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {session.role === 'patient' ? (
                          <HeartHandshake size={16} aria-hidden="true" />
                        ) : (
                          <UserCheck size={16} aria-hidden="true" />
                        )}
                        <span>
                          {role === 'patient' ? t('nav.caregiver') : t('nav.patient')}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountOpen(false)
                          onOpenCalibration()
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] rounded-xl font-semibold text-[14px] border transition-colors hover:bg-[var(--brand-tint)]"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          borderColor: 'var(--border-default)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <Sparkles size={16} aria-hidden="true" />
                        <span>{t('nav.calibration')}</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountOpen(false)
                          onSignOut()
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] rounded-xl font-semibold text-[14px] border transition-colors hover:bg-[var(--brand-tint)]"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          borderColor: 'var(--border-default)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <LogOut size={16} aria-hidden="true" />
                        <span>{t('nav.signOut')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignOut}
                className="cg-btn-pill-cta inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-[14px] whitespace-nowrap"
              >
                <LogIn size={15} aria-hidden="true" />
                <span>{t('nav.signIn')}</span>
              </button>
            )}

            {/* Signature glowing pill primary CTA button (right edge, matching reference) */}
            {session && (
              <button
                type="button"
                onClick={onOpenCalibration}
                className="hidden sm:inline-flex cg-btn-pill-cta items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-[13px] whitespace-nowrap"
              >
                <Zap size={14} className="text-amber-300" aria-hidden="true" />
                <span>Calibrate</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Full-width dark green hero slot if provided by screen */}
      {hero}

      {/* Slim context strip with role quick-switch */}
      <div
        className="border-b"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-7 py-2 flex flex-wrap items-center justify-between gap-2 text-[13px] sm:text-[14px]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
            {session ? (
              <>
                <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t('nav.welcomeUser', { name: firstName })}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>
                  {session.id} • {session.role === 'patient' ? session.room : session.assignedRooms}
                </span>
              </>
            ) : (
              <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                {t('brand.roomBadge')}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex rounded-full p-0.5 border"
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
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[13px] font-semibold transition-colors"
                style={{
                  backgroundColor: role === 'patient' ? 'var(--brand-primary)' : 'transparent',
                  color: role === 'patient' ? 'var(--brand-primary-fg)' : 'var(--text-secondary)',
                }}
              >
                <UserCheck size={13} aria-hidden="true" />
                <span>{t('nav.patient')}</span>
              </button>
              <button
                type="button"
                onClick={() => onRoleChange('caregiver')}
                aria-pressed={role === 'caregiver'}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[13px] font-semibold transition-colors"
                style={{
                  backgroundColor: role === 'caregiver' ? 'var(--brand-primary)' : 'transparent',
                  color: role === 'caregiver' ? 'var(--brand-primary-fg)' : 'var(--text-secondary)',
                }}
              >
                <HeartHandshake size={13} aria-hidden="true" />
                <span>{t('nav.caregiver')}</span>
              </button>
            </div>

            <span className="hidden md:inline text-[13px]" style={{ color: 'var(--text-muted)' }}>
              {t('brand.sidebarDisclaimer')}{' '}
              <strong style={{ color: 'var(--text-secondary)' }}>{t('brand.notEmergencies')}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main full-width page content */}
      <main
        id="main-content"
        className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-12 max-w-[1400px] w-full mx-auto"
      >
        {children}
      </main>

      {/* Mobile / Tablet Bottom Tab Bar (< lg) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t grid grid-cols-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
          boxShadow: '0 -4px 16px rgba(6, 40, 28, 0.08)',
        }}
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map(({ id, labelKey, Icon, iconColor }) => {
          const active = activeScreen === id
          const showBadge = id === 'caregiver' && pendingCount > 0
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 min-h-[64px] text-[11px] sm:text-[12px] font-semibold transition-colors"
              style={{
                color: active ? 'var(--brand-primary)' : 'var(--text-secondary)',
                backgroundColor: active ? 'var(--brand-tint)' : 'transparent',
              }}
            >
              <Icon
                size={19}
                strokeWidth={active ? 2.4 : 2.1}
                style={{ color: active ? 'var(--brand-primary)' : iconColor }}
                aria-hidden="true"
              />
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
