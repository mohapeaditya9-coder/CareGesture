import React, { useEffect, useState } from 'react'
import {
  Hand,
  Handshake,
  Bell,
  History,
  Database,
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
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'
import { LANGUAGES } from '../data/translations'

/**
 * 4 bottom navigation options:
 * Patient, Caregiver, History, Database
 */
export const BOTTOM_NAV_ITEMS = [
  { id: 'patient', label: 'Patient', labelKey: 'nav.patient', Icon: Hand },
  { id: 'caregiver', label: 'Caregiver', labelKey: 'nav.caregiver', Icon: HeartHandshake },
  { id: 'history', label: 'History', labelKey: 'nav.history', Icon: History },
  { id: 'database', label: 'Database', Icon: Database },
]

/**
 * All other navigation sections live cleanly inside the Sidebar.
 */
export const SIDEBAR_NAV_ITEMS = [
  { id: 'notifications', fallback: 'Notifications', Icon: Bell, color: '#d97706' },
  { id: 'family', labelKey: 'nav.familyFull', fallback: 'Family Status', Icon: Heart, color: '#e11d48' },
  { id: 'studio', labelKey: 'nav.studioFull', fallback: 'Gesture Studio', Icon: SlidersHorizontal, color: '#0d9488' },
  { id: 'results', labelKey: 'nav.resultsFull', fallback: 'Model Results', Icon: BarChart3, color: '#16a34a' },
  { id: 'calibration', labelKey: 'nav.calibration', fallback: 'Calibration Wizard', Icon: Sparkles, color: '#ca8a04' },
]

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'U'
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/**
 * Shared BrandLogo — Rounded dark-green gradient badge + cohesive green wordmark.
 */
export function BrandLogo({ brandName = 'CareGesture', onClick, subtitle }) {
  const isDefault = brandName === 'CareGesture'
  const firstPart = isDefault ? 'Care' : brandName
  const secondPart = isDefault ? 'Gesture' : ''

  const inner = (
    <>
      <span
        className="cg-icon-glow w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{
          background: 'var(--logo-bg)',
          color: '#ffffff',
        }}
      >
        <Handshake size={22} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="cg-display text-[21px] font-extrabold tracking-tight whitespace-nowrap">
          <span style={{ color: 'var(--brand-primary)' }}>{firstPart}</span>
          {secondPart && <span style={{ color: 'var(--brand-accent)' }}>{secondPart}</span>}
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
  // Collapsible desktop sidebar + slide-over drawer on mobile (starts collapsed for spacious full-width view)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && mobileDrawerOpen) setMobileDrawerOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [mobileDrawerOpen])

  const firstName = session?.name ? session.name.trim().split(/\s+/)[0] : ''
  const initials = getInitials(session?.name)

  const handleSelectNav = (id) => {
    onNavigate(id)
    setMobileDrawerOpen(false)
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Drawer mobile close header */}
      <div
        className="lg:hidden px-4 h-[66px] border-b flex items-center justify-between shrink-0"
        style={{ borderColor: 'var(--border-default)' }}
      >
        <BrandLogo brandName={t('brand.name')} onClick={() => handleSelectNav('patient')} />
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(false)}
          aria-label="Close sidebar"
          className="w-9 h-9 rounded-xl border flex items-center justify-center"
          style={{
            borderColor: 'var(--border-default)',
            color: 'var(--text-primary)',
            backgroundColor: 'var(--bg-subtle)',
          }}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3.5 space-y-4">
        {/* Account & Room Info */}
        <section className="space-y-1.5" aria-label="Account details">
          <p
            className="px-2 text-[11px] font-bold uppercase tracking-[0.12em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Account
          </p>
          {session ? (
            <div
              className="rounded-2xl border p-3 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0"
                  style={{ background: 'var(--logo-bg)', color: '#ffffff' }}
                  aria-hidden="true"
                >
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {session.name}
                  </p>
                  <p className="text-[11.5px] font-medium truncate" style={{ color: 'var(--text-muted)' }}>
                    {session.id} • {session.role === 'patient' ? t('nav.patient') : t('nav.caregiver')}
                  </p>
                </div>
              </div>

              <div className="space-y-0.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                <p className="flex items-center gap-1.5">
                  <Home size={13} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                  <span className="truncate">
                    {session.role === 'patient' ? session.room : session.assignedRooms}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false)
                  onSignOut()
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border text-[12.5px] font-semibold transition-colors hover:bg-[var(--brand-tint)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              >
                <LogOut size={13} aria-hidden="true" />
                <span>{t('nav.signOut')}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileDrawerOpen(false)
                onSignOut()
              }}
              className="cg-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-[14px]"
            >
              <LogIn size={16} aria-hidden="true" />
              <span>{t('nav.signIn')}</span>
            </button>
          )}
        </section>

        {/* Active Role Switcher */}
        <section className="space-y-2" aria-label="Switch user role">
          <p
            className="px-2 text-[11px] font-bold uppercase tracking-[0.12em]"
            style={{ color: 'var(--text-muted)' }}
          >
            View Mode
          </p>
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-default)',
            }}
            role="group"
            aria-label="Switch user role"
          >
            <button
              type="button"
              onClick={() => {
                onRoleChange('patient')
                setMobileDrawerOpen(false)
              }}
              aria-pressed={role === 'patient'}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[13px] font-semibold transition-all ${
                role === 'patient' ? 'cg-icon-glow' : ''
              }`}
              style={{
                backgroundColor: role === 'patient' ? 'var(--brand-primary)' : 'transparent',
                color: role === 'patient' ? 'var(--brand-primary-fg)' : 'var(--text-secondary)',
              }}
            >
              <UserCheck size={14} aria-hidden="true" />
              <span>{t('nav.patient')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onRoleChange('caregiver')
                setMobileDrawerOpen(false)
              }}
              aria-pressed={role === 'caregiver'}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[13px] font-semibold transition-all ${
                role === 'caregiver' ? 'cg-icon-glow' : ''
              }`}
              style={{
                backgroundColor: role === 'caregiver' ? 'var(--brand-primary)' : 'transparent',
                color: role === 'caregiver' ? 'var(--brand-primary-fg)' : 'var(--text-secondary)',
              }}
            >
              <HeartHandshake size={14} aria-hidden="true" />
              <span>{t('nav.caregiver')}</span>
            </button>
          </div>
        </section>

        {/* Secondary Navigation: Family, Studio, Results, Calibration */}
        <section className="space-y-1.5" aria-label="More CareGesture tools">
          <p
            className="px-2 pb-1 text-[11px] font-bold uppercase tracking-[0.12em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Tools & Details
          </p>
          {SIDEBAR_NAV_ITEMS.map(({ id, labelKey, fallback, Icon, color }) => {
            const active = activeScreen === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectNav(id)}
                aria-current={active ? 'page' : undefined}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] min-h-[44px] transition-all text-left"
                style={{
                  backgroundColor: active ? 'var(--brand-tint)' : 'transparent',
                  color: active ? 'var(--brand-primary)' : 'var(--text-primary)',
                  fontWeight: active ? 700 : 500,
                }}
              >
                <Icon
                  size={17}
                  strokeWidth={active ? 2.4 : 2.1}
                  style={{ color: active ? 'var(--brand-primary)' : color }}
                  aria-hidden="true"
                />
                <span className="truncate">{labelKey ? t(labelKey) : fallback}</span>
              </button>
            )
          })}
        </section>

        {/* Preferences: Language, Theme, Help */}
        <section className="space-y-2.5" aria-label="Preferences">
          <p
            className="px-2 text-[11px] font-bold uppercase tracking-[0.12em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Preferences
          </p>

          {/* Language */}
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-default)',
            }}
          >
            <Globe size={15} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
            <label htmlFor="cg-lang-select" className="sr-only">
              {t('nav.languageLabel')}
            </label>
            <select
              id="cg-lang-select"
              value={lang}
              onChange={(e) => onChangeLang(e.target.value)}
              aria-label={t('nav.languageLabel')}
              className="flex-1 bg-transparent py-1 text-[13.5px] font-semibold cursor-pointer focus:outline-none"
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
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-[13.5px] font-semibold transition-colors hover:bg-[var(--brand-tint)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          >
            <span className="inline-flex items-center gap-2">
              {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
              <span>{theme === 'dark' ? t('nav.lightTheme') : t('nav.darkTheme')}</span>
            </span>
          </button>

          {/* About / Help */}
          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen(false)
              onOpenDemoHelp()
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border text-[13.5px] font-semibold transition-colors hover:bg-[var(--brand-tint)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          >
            <HelpCircle size={16} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
            <span>{t('nav.aboutTitle')}</span>
          </button>
        </section>
      </div>

      {/* Prototype disclaimer at bottom of sidebar */}
      <div
        className="p-4 border-t text-[12px] leading-relaxed"
        style={{
          borderColor: 'var(--border-default)',
          color: 'var(--text-muted)',
        }}
      >
        <p>{t('brand.sidebarDisclaimer')}</p>
        <p className="font-bold mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          {t('brand.notEmergencies')}
        </p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex flex-col">
      {/* Crisp Minimal Top Header Bar */}
      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: 'var(--header-bg)',
          borderColor: 'var(--header-border)',
          boxShadow: 'var(--shadow-header)',
        }}
      >
        <div className="w-full px-2.5 sm:px-4 lg:px-5 h-[66px] flex items-center justify-between gap-2 lg:gap-3">
          {/* Left: Sidebar toggle + CareGesture Logo */}
          <div className="flex items-center gap-2 lg:gap-3 shrink-0">
            {/* Desktop sidebar collapse toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
              aria-expanded={sidebarOpen}
              className="hidden lg:inline-flex w-10 h-10 rounded-xl border items-center justify-center shrink-0 transition-colors hover:bg-[var(--brand-tint)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              {sidebarOpen ? <PanelLeftClose size={18} aria-hidden="true" /> : <PanelLeftOpen size={18} aria-hidden="true" />}
            </button>

            {/* Mobile drawer menu toggle */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open menu sidebar"
              className="lg:hidden inline-flex w-9 h-9 sm:w-10 sm:h-10 rounded-xl border items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              <Menu size={19} aria-hidden="true" />
            </button>

            <BrandLogo brandName={t('brand.name')} onClick={() => onNavigate('patient')} />
          </div>

          {/* Center (Laptop / Desktop >= 768px): Primary 4 options instead of bottom bar */}
          <nav
            className="hidden md:flex items-center gap-0.5 lg:gap-1.5 min-w-0 shrink-0"
            aria-label="Primary navigation"
          >
            {BOTTOM_NAV_ITEMS.map(({ id, label, labelKey, Icon }) => {
              const active = activeScreen === id
              const showBadge = id === 'caregiver' && pendingCount > 0
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-current={active ? 'page' : undefined}
                  className="relative inline-flex items-center gap-1 lg:gap-1.5 px-2 lg:px-3.5 py-2 rounded-xl text-[12.5px] lg:text-[13.5px] whitespace-nowrap transition-colors hover:bg-[var(--brand-tint)]"
                  style={{
                    color: active ? 'var(--brand-primary)' : 'var(--text-secondary)',
                    backgroundColor: active ? 'var(--brand-tint)' : 'transparent',
                    fontWeight: active ? 700 : 600,
                  }}
                >
                  <Icon
                    size={15}
                    strokeWidth={active ? 2.4 : 2}
                    aria-hidden="true"
                  />
                  <span>{labelKey ? t(labelKey) : label}</span>
                  {showBadge && (
                    <span
                      className="min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center leading-none"
                      style={{
                        backgroundColor:
                          overdueCount > 0 ? 'var(--status-overdue-border)' : 'var(--status-pending-border)',
                        color: '#ffffff',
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

          {/* Right: Notification Bell shortcut + Calibrate + User Greeting */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              aria-label={`Notifications${pendingCount > 0 ? `, ${pendingCount} pending` : ''}`}
              className="relative w-10 h-10 rounded-xl border flex items-center justify-center transition-colors hover:bg-[var(--brand-tint)]"
              style={{
                backgroundColor:
                  activeScreen === 'notifications' ? 'var(--brand-tint)' : 'var(--bg-surface)',
                borderColor:
                  activeScreen === 'notifications' ? 'var(--brand-primary)' : 'var(--border-default)',
                color:
                  activeScreen === 'notifications' ? 'var(--brand-primary)' : 'var(--text-primary)',
              }}
            >
              <Bell size={18} aria-hidden="true" />
              {pendingCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10.5px] font-bold flex items-center justify-center leading-none"
                  style={{
                    backgroundColor:
                      overdueCount > 0 ? 'var(--status-overdue-border)' : 'var(--status-pending-border)',
                    color: '#ffffff',
                  }}
                >
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCalibration}
              className="hidden lg:inline-flex cg-btn-pill-cta items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-[13px] whitespace-nowrap"
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>Calibrate</span>
            </button>

            {session && (
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 1024) setMobileDrawerOpen(true)
                  else setSidebarOpen(true)
                }}
                aria-label={`${t('nav.signedInAs')} ${session.name}`}
                className="inline-flex items-center gap-2 p-1 pr-1 xl:pr-2.5 rounded-full border transition-colors hover:border-[var(--brand-primary)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-default)',
                }}
              >
                <span
                  className="cg-icon-glow w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0"
                  style={{ background: 'var(--logo-bg)', color: '#ffffff' }}
                  aria-hidden="true"
                >
                  {initials}
                </span>
                <span
                  className="hidden xl:inline text-[13px] font-semibold max-w-[90px] truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {firstName}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout Shell: Collapsible Left Sidebar + Content */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Persistent/Collapsible Left Sidebar */}
        {sidebarOpen && (
          <aside
            className="hidden lg:block w-[264px] shrink-0 border-r sticky top-[66px] h-[calc(100vh-66px)] overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
            }}
            aria-label="Sidebar navigation and details"
          >
            {sidebarContent}
          </aside>
        )}

        {/* Mobile / Tablet Slide-over Sidebar Drawer */}
        {mobileDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <aside
              className="relative z-10 w-[290px] max-w-[85vw] h-full border-r shadow-2xl"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
              }}
              aria-label="Sidebar menu"
            >
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Content Column (Hero Banner + Page Body) */}
        <div className="relative flex-1 min-w-0 flex flex-col cg-sheet-page">
          <div className="relative z-10">{hero}</div>
          <main
            id="main-content"
            className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-28 md:pb-8 max-w-[1320px] w-full mx-auto"
          >
            {children}
          </main>
        </div>
      </div>

      {/* Fixed Bottom Navigation Bar — Present on Mobile (< 768px), Absent on Laptop/Desktop */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
          boxShadow: '0 -4px 18px rgba(6, 40, 28, 0.08)',
        }}
        aria-label="Bottom primary navigation"
      >
        <div className="max-w-[680px] mx-auto grid grid-cols-4 h-[72px]">
          {BOTTOM_NAV_ITEMS.map(({ id, label, labelKey, Icon }) => {
            const active = activeScreen === id
            const showBadge = id === 'caregiver' && pendingCount > 0
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={active ? 'page' : undefined}
                className="relative flex flex-col items-center justify-center gap-1 px-1 py-2 text-[11.5px] sm:text-[12.5px] transition-colors"
                style={{
                  color: active ? 'var(--brand-primary)' : 'var(--text-muted)',
                  backgroundColor: active ? 'var(--brand-tint)' : 'transparent',
                  fontWeight: active ? 700 : 600,
                }}
              >
                {active && (
                  <span
                    className="absolute top-0 inset-x-4 sm:inset-x-6 h-[3px] rounded-b-full"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                    aria-hidden="true"
                  />
                )}
                <Icon
                  size={20}
                  strokeWidth={active ? 2.4 : 2}
                  aria-hidden="true"
                />
                <span className="truncate max-w-full">{labelKey ? t(labelKey) : label}</span>
                {showBadge && (
                  <span
                    className="absolute top-1.5 right-[24%] sm:right-[30%] min-w-[18px] h-[18px] px-1 rounded-full text-[10.5px] font-bold flex items-center justify-center leading-none"
                    style={{
                      backgroundColor:
                        overdueCount > 0 ? 'var(--status-overdue-border)' : 'var(--status-pending-border)',
                      color: '#ffffff',
                    }}
                    aria-label={`${pendingCount} pending requests`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
