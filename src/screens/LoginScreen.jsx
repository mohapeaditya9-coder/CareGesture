import React, { useState } from 'react'
import {
  UserCheck,
  HeartHandshake,
  Globe,
  Sun,
  Moon,
  ArrowRight,
  Info,
  Sparkles,
  LogIn,
  Play,
  BarChart3,
  ArrowDown,
  Search,
  Zap,
  Hand,
  Bell,
  Heart,
  SlidersHorizontal,
} from 'lucide-react'
import { LANGUAGES } from '../data/translations'
import { BrandLogo } from '../components/Layout'
import { HeroBanner } from '../components/HeroBanner'
import heroImage from '../assets/caregesture-hero.jpg'

const STORAGE_KEY_ACCOUNTS = 'caregesture_accounts_v1'

const DEMO_PATIENT = {
  role: 'patient',
  id: 'PT-204',
  name: 'Asha Deshmukh',
  room: 'Room 204 • Bed A',
  ward: 'Ground Floor — Family Care',
  age: '68',
  familyContact: 'Rohan (Son) • Demo note',
}

const DEMO_CAREGIVER = {
  role: 'caregiver',
  id: 'CG-108',
  name: 'Priya Sharma',
  relationRole: 'family',
  shift: 'morning',
  assignedRooms: 'Rooms 201–208',
}

function loadSavedAccounts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ACCOUNTS)
    const parsed = raw ? JSON.parse(raw) : []
    const base = [DEMO_PATIENT, DEMO_CAREGIVER]
    if (!Array.isArray(parsed)) return base
    const map = new Map()
    for (const acc of [...base, ...parsed]) {
      if (acc?.id) map.set(String(acc.id).toUpperCase(), acc)
    }
    return Array.from(map.values())
  } catch {
    return [DEMO_PATIENT, DEMO_CAREGIVER]
  }
}

function saveAccount(account) {
  try {
    const existing = loadSavedAccounts()
    const map = new Map(existing.map((a) => [String(a.id).toUpperCase(), a]))
    map.set(String(account.id).toUpperCase(), account)
    localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(Array.from(map.values())))
  } catch {
    // ignore storage errors
  }
}

/**
 * LoginScreen — Landing Page styled with crisp white navbar, dark green hero
 * banner with floating Live Care Snapshot card, and clean white auth cards below.
 *
 * BACKEND_HOOK: Replace localStorage account persistence with Firebase Auth,
 * FastAPI JWT, or Streamlit session auth. Never store real passwords here.
 */
export function LoginScreen({
  t,
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  onLogin,
  onSkip,
  onNavigateDirect,
  stats = { gesturesCount: 6, pendingCount: 2, avgResponseSec: 42, activeRoom: 'Room 204' },
}) {
  const [tab, setTab] = useState('patient')
  const [signInError, setSignInError] = useState('')

  // Returning user login & hero quick-ID bar
  const [savedAccounts, setSavedAccounts] = useState(() => loadSavedAccounts())
  const [loginId, setLoginId] = useState('')
  const [heroQuickId, setHeroQuickId] = useState('')
  const [loginPin, setLoginPin] = useState('')
  const [loginError, setLoginError] = useState('')

  // New Patient Sign-In form
  const [patientForm, setPatientForm] = useState({
    id: '',
    name: '',
    room: '',
    ward: '',
    age: '',
    familyContact: '',
  })

  // New Caregiver Sign-In form
  const [caregiverForm, setCaregiverForm] = useState({
    id: '',
    name: '',
    relationRole: 'family',
    shift: 'morning',
    assignedRooms: '',
    pin: '',
  })

  const handlePatientSignIn = (e) => {
    e.preventDefault()
    if (!patientForm.id.trim() || !patientForm.name.trim() || !patientForm.room.trim()) {
      setSignInError(t('login.requiredError'))
      return
    }
    setSignInError('')
    const account = {
      role: 'patient',
      id: patientForm.id.trim(),
      name: patientForm.name.trim(),
      room: patientForm.room.trim(),
      ward: patientForm.ward.trim(),
      age: patientForm.age.trim(),
      familyContact: patientForm.familyContact.trim(),
    }
    saveAccount(account)
    setSavedAccounts(loadSavedAccounts())
    onLogin(account)
  }

  const handleCaregiverSignIn = (e) => {
    e.preventDefault()
    if (!caregiverForm.id.trim() || !caregiverForm.name.trim() || !caregiverForm.assignedRooms.trim()) {
      setSignInError(t('login.requiredError'))
      return
    }
    setSignInError('')
    const account = {
      role: 'caregiver',
      id: caregiverForm.id.trim(),
      name: caregiverForm.name.trim(),
      relationRole: caregiverForm.relationRole,
      shift: caregiverForm.shift,
      assignedRooms: caregiverForm.assignedRooms.trim(),
    }
    saveAccount(account)
    setSavedAccounts(loadSavedAccounts())
    onLogin(account)
  }

  const handleReturningLogin = (e) => {
    e.preventDefault()
    const targetId = loginId.trim().toUpperCase()
    if (!targetId) {
      setLoginError(t('login.loginNotFound'))
      return
    }
    const found = savedAccounts.find((a) => String(a.id).toUpperCase() === targetId)
    if (!found) {
      setLoginError(t('login.loginNotFound'))
      return
    }
    setLoginError('')
    onLogin(found)
  }

  const handleHeroQuickSubmit = (e) => {
    e.preventDefault()
    const targetId = heroQuickId.trim().toUpperCase()
    if (!targetId) {
      onLogin(DEMO_PATIENT)
      return
    }
    const found = savedAccounts.find((a) => String(a.id).toUpperCase() === targetId)
    if (found) {
      onLogin(found)
      return
    }
    setLoginId(heroQuickId.trim())
    setLoginError(t('login.loginNotFound'))
    document.getElementById('login-auth-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  const inputStyle = {
    backgroundColor: 'var(--bg-subtle)',
    color: 'var(--text-primary)',
    borderColor: 'var(--border-default)',
  }

  const jumpToScreen = (screenId) => {
    if (onNavigateDirect) {
      onNavigateDirect(screenId)
    } else if (onSkip) {
      onSkip()
    }
  }

  const navPreviewLinks = [
    { id: 'patient', label: t('nav.patient'), Icon: Hand, color: '#059669' },
    { id: 'family', label: t('nav.family'), Icon: Heart, color: '#e11d48' },
    { id: 'caregiver', label: t('nav.caregiver'), Icon: Bell, color: '#d97706' },
    { id: 'studio', label: t('nav.studio'), Icon: SlidersHorizontal, color: '#0d9488' },
    { id: 'results', label: t('nav.results'), Icon: BarChart3, color: '#16a34a' },
  ]

  const nowStamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
    >
      {/* Crisp white top navbar matching reference */}
      <header
        className="sticky top-0 z-30 w-full border-b"
        style={{
          backgroundColor: 'var(--header-bg)',
          borderColor: 'var(--header-border)',
          boxShadow: 'var(--shadow-header)',
        }}
      >
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 h-[70px] flex items-center justify-between gap-3">
          <BrandLogo brandName={t('brand.name')} />

          {/* Preview navigation pills mirroring reference header */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Quick preview navigation">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[14px] font-bold"
              style={{
                backgroundColor: 'var(--brand-tint)',
                color: 'var(--brand-primary)',
              }}
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>Home</span>
            </span>
            {navPreviewLinks.map(({ id, label, Icon, color }) => (
              <button
                key={id}
                type="button"
                onClick={() => jumpToScreen(id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[14px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ color: 'var(--text-primary)' }}
              >
                <Icon size={15} style={{ color }} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center rounded-xl border min-h-[40px]"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
            >
              <Globe
                size={15}
                className="ml-2 shrink-0"
                style={{ color: 'var(--brand-primary)' }}
                aria-hidden="true"
              />
              <label htmlFor="login-lang" className="sr-only">
                {t('nav.languageLabel')}
              </label>
              <select
                id="login-lang"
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

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t('nav.lightTheme') : t('nav.darkTheme')}
              className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors hover:bg-[var(--brand-tint)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => onLogin(DEMO_PATIENT)}
              className="hidden sm:inline-flex cg-btn-pill-cta items-center gap-1.5 px-4 py-2 min-h-[40px] text-[13.5px] whitespace-nowrap"
            >
              <Zap size={14} className="text-amber-300" aria-hidden="true" />
              <span>Launch Demo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Signature Dark Green Gradient Hero Section with Floating 2x2 Snapshot Card */}
      <HeroBanner
        eyebrow="Next-Gen Assistive Hand-Gesture Care"
        title="Understand Patient Needs in Real Time with Precision"
        subtitle={t('login.subtitle')}
        searchSlot={
          <form
            onSubmit={handleHeroQuickSubmit}
            className="cg-hero-search-shell p-1.5 flex items-center gap-2"
          >
            <div className="flex-1 flex items-center gap-2 bg-white rounded-full px-4 py-2.5 min-h-[46px]">
              <Search size={17} className="text-emerald-800 shrink-0" aria-hidden="true" />
              <label htmlFor="hero-quick-id" className="sr-only">
                {t('login.loginIdLabel')}
              </label>
              <input
                id="hero-quick-id"
                type="text"
                value={heroQuickId}
                onChange={(e) => setHeroQuickId(e.target.value)}
                placeholder="Enter ID (e.g. PT-204, CG-108)..."
                className="w-full bg-transparent text-[14.5px] font-medium text-[#0f241c] placeholder:text-[#5c786d] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[46px] rounded-full text-[14px] font-bold text-white shrink-0 transition-transform hover:scale-[1.02]"
              style={{
                background: 'linear-gradient(135deg, #064e3b 0%, #0d7a51 100%)',
                boxShadow: '0 6px 16px rgba(3, 38, 27, 0.35)',
              }}
            >
              <span>Open App</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </form>
        }
        tagsLabel="Quick Access:"
        tags={[
          { label: 'PT-204 Patient', onClick: () => onLogin(DEMO_PATIENT) },
          { label: 'CG-108 Caregiver', onClick: () => onLogin(DEMO_CAREGIVER) },
          { label: 'Family View', onClick: () => jumpToScreen('family') },
          { label: 'Gesture Studio', onClick: () => jumpToScreen('studio') },
        ]}
        actions={
          <>
            <button
              type="button"
              onClick={() => onLogin(DEMO_PATIENT)}
              className="cg-hero-btn-white inline-flex items-center gap-2 px-4 py-2.5 min-h-[46px] text-[14px] whitespace-nowrap"
            >
              <Play size={15} fill="currentColor" aria-hidden="true" />
              <span>{t('login.demoPatientBtn')}</span>
            </button>
            <button
              type="button"
              onClick={() => onLogin(DEMO_CAREGIVER)}
              className="cg-hero-btn-glass inline-flex items-center gap-2 px-4 py-2.5 min-h-[46px] text-[14px] whitespace-nowrap"
            >
              <BarChart3 size={15} aria-hidden="true" />
              <span>{t('login.demoCaregiverBtn')}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('login-auth-section')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="cg-hero-btn-glass inline-flex items-center gap-2 px-4 py-2.5 min-h-[46px] text-[14px] whitespace-nowrap"
            >
              <ArrowDown size={15} className="text-amber-300" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          </>
        }
        snapshot={{
          title: 'Live Care Snapshot',
          statusLabel: 'Active Prototype',
          metrics: [
            {
              label: 'Gestures Ready',
              value: stats.gesturesCount,
              color: 'var(--brand-primary)',
            },
            {
              label: 'Avg Response',
              value: stats.avgResponseSec,
              unit: 'sec',
              color: '#059669',
              unitColor: '#047857',
            },
            {
              label: 'Pending Alerts',
              value: stats.pendingCount,
              color: 'var(--text-primary)',
            },
            {
              label: 'Primary Room',
              value: stats.activeRoom,
              color: 'var(--text-primary)',
            },
          ],
          footer: `Last synced: Today ${nowStamp} • Local prototype`,
        }}
      />

      {/* Main Content Area below Hero */}
      <main
        id="login-auth-section"
        className="max-w-[1360px] w-full mx-auto py-8 sm:py-10 px-4 sm:px-6 lg:px-8 space-y-8 flex-1"
      >
        {/* Warm bedside preview strip */}
        <div
          className="cg-card overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center"
        >
          <div className="md:col-span-5 aspect-[16/9] md:aspect-auto md:h-full overflow-hidden">
            <img
              src={heroImage}
              alt="A caregiver gently holding an elderly patient's hands at the bedside"
              className="w-full h-full object-cover object-[50%_58%] block min-h-[190px]"
            />
          </div>
          <div className="md:col-span-7 p-6 sm:p-8 space-y-3">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold"
              style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>{t('brand.subtitle')}</span>
            </span>
            <h2
              className="cg-display text-[24px] sm:text-[28px] font-extrabold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {t('login.title')}
            </h2>
            <p className="text-[15.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {t('login.subtitle')}
            </p>
            {onSkip && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onSkip}
                  className="text-[14px] font-bold underline underline-offset-4 transition-colors"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  {t('nav.signIn')} later
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Side-by-side: LOG IN box on LEFT, SIGN IN / REGISTER box on RIGHT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Already signed in? Log in */}
          <section className="lg:col-span-5 cg-card p-6 sm:p-7 space-y-5" aria-labelledby="returning-login-heading">
            <div className="flex items-start gap-3">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
              >
                <LogIn size={20} aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="returning-login-heading"
                  className="cg-display text-[20px] font-extrabold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {t('login.alreadyTitle')}
                </h2>
                <p className="text-[14.5px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {t('login.alreadyDesc')}
                </p>
              </div>
            </div>

            {loginError && (
              <div
                role="alert"
                className="rounded-xl border p-3 text-[14.5px] font-medium"
                style={{
                  backgroundColor: 'var(--status-overdue-bg)',
                  borderColor: 'var(--status-overdue-border)',
                  color: 'var(--status-overdue-fg)',
                }}
              >
                {loginError}
              </div>
            )}

            <form onSubmit={handleReturningLogin} className="space-y-3.5" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="return-id" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {t('login.loginIdLabel')}
                </label>
                <input
                  id="return-id"
                  type="text"
                  value={loginId}
                  onChange={(e) => {
                    setLoginId(e.target.value)
                    if (loginError) setLoginError('')
                  }}
                  placeholder={t('login.loginIdPlaceholder')}
                  className="w-full px-4 py-2.5 min-h-[48px] rounded-xl border text-[15.5px]"
                  style={inputStyle}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="return-pin" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {t('login.pinLabel')}
                </label>
                <input
                  id="return-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value)}
                  placeholder={t('login.pinPlaceholder')}
                  className="w-full px-4 py-2.5 min-h-[48px] rounded-xl border text-[15.5px]"
                  style={inputStyle}
                />
              </div>

              <button
                type="submit"
                className="cg-btn-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[50px] text-[15.5px]"
              >
                <LogIn size={18} aria-hidden="true" />
                <span>{t('login.loginBtn')}</span>
              </button>
            </form>

            {/* Saved quick-login profiles */}
            <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border-default)' }}>
              <p className="text-[13px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                {t('login.savedProfilesLabel')}
              </p>
              <div className="flex flex-wrap gap-2">
                {savedAccounts.map((acc) => (
                  <button
                    key={`${acc.role}-${acc.id}`}
                    type="button"
                    onClick={() => onLogin(acc)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[13.5px] font-semibold transition-colors hover:bg-[var(--brand-tint)]"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {acc.role === 'patient' ? (
                      <UserCheck size={14} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                    ) : (
                      <HeartHandshake size={14} style={{ color: 'var(--brand-secondary)' }} aria-hidden="true" />
                    )}
                    <span>
                      {acc.name} ({acc.id})
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div
              className="cg-card-subtle p-3.5 flex items-start gap-2.5 text-[13.5px] leading-snug"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Info size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
              <p>{t('login.prototypeNote')}</p>
            </div>
          </section>

          {/* RIGHT: SIGN IN / REGISTER section for new Patient & Caregiver */}
          <section className="lg:col-span-7 cg-card p-6 sm:p-7 space-y-5" aria-labelledby="signin-section-heading">
            <div className="space-y-1">
              <h2
                id="signin-section-heading"
                className="cg-display text-[22px] sm:text-[24px] font-extrabold"
                style={{ color: 'var(--text-primary)' }}
              >
                {t('login.signInSectionTitle')}
              </h2>
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                {t('login.signInSectionDesc')}
              </p>
            </div>

            <div
              className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl border"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'patient'}
                onClick={() => {
                  setTab('patient')
                  setSignInError('')
                }}
                className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-[15.5px] font-bold min-h-[50px] transition-all"
                style={{
                  backgroundColor: tab === 'patient' ? 'var(--bg-surface)' : 'transparent',
                  color: tab === 'patient' ? 'var(--brand-primary)' : 'var(--text-secondary)',
                  boxShadow: tab === 'patient' ? 'var(--shadow-card)' : 'none',
                }}
              >
                <UserCheck size={19} aria-hidden="true" />
                <span>{t('nav.patient')}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'caregiver'}
                onClick={() => {
                  setTab('caregiver')
                  setSignInError('')
                }}
                className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-[15.5px] font-bold min-h-[50px] transition-all"
                style={{
                  backgroundColor: tab === 'caregiver' ? 'var(--bg-surface)' : 'transparent',
                  color: tab === 'caregiver' ? 'var(--brand-primary)' : 'var(--text-secondary)',
                  boxShadow: tab === 'caregiver' ? 'var(--shadow-card)' : 'none',
                }}
              >
                <HeartHandshake size={19} aria-hidden="true" />
                <span>{t('nav.caregiver')}</span>
              </button>
            </div>

            {signInError && (
              <div
                role="alert"
                className="rounded-xl border p-3.5 text-[15px] font-medium"
                style={{
                  backgroundColor: 'var(--status-overdue-bg)',
                  borderColor: 'var(--status-overdue-border)',
                  color: 'var(--status-overdue-fg)',
                }}
              >
                {signInError}
              </div>
            )}

            {tab === 'patient' && (
              <form onSubmit={handlePatientSignIn} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="pt-id" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.patientId')} *
                    </label>
                    <input
                      id="pt-id"
                      type="text"
                      required
                      value={patientForm.id}
                      onChange={(e) => setPatientForm((f) => ({ ...f, id: e.target.value }))}
                      placeholder="e.g. PT-209"
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pt-name" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.patientName')} *
                    </label>
                    <input
                      id="pt-name"
                      type="text"
                      required
                      value={patientForm.name}
                      onChange={(e) => setPatientForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Full name"
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pt-room" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.room')} *
                    </label>
                    <input
                      id="pt-room"
                      type="text"
                      required
                      value={patientForm.room}
                      onChange={(e) => setPatientForm((f) => ({ ...f, room: e.target.value }))}
                      placeholder="e.g. Room 209 • Bed B"
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pt-ward" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.ward')}
                    </label>
                    <input
                      id="pt-ward"
                      type="text"
                      value={patientForm.ward}
                      onChange={(e) => setPatientForm((f) => ({ ...f, ward: e.target.value }))}
                      placeholder="e.g. Ground Floor"
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pt-age" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.age')}
                    </label>
                    <input
                      id="pt-age"
                      type="number"
                      min="0"
                      max="120"
                      value={patientForm.age}
                      onChange={(e) => setPatientForm((f) => ({ ...f, age: e.target.value }))}
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pt-contact" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.familyContact')}
                    </label>
                    <input
                      id="pt-contact"
                      type="text"
                      value={patientForm.familyContact}
                      onChange={(e) => setPatientForm((f) => ({ ...f, familyContact: e.target.value }))}
                      placeholder="Family contact name"
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="cg-btn-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[54px] text-[16.5px]"
                >
                  <span>{t('login.registerPatientBtn')}</span>
                  <ArrowRight size={19} aria-hidden="true" />
                </button>
              </form>
            )}

            {tab === 'caregiver' && (
              <form onSubmit={handleCaregiverSignIn} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="cg-id" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.caregiverId')} *
                    </label>
                    <input
                      id="cg-id"
                      type="text"
                      required
                      value={caregiverForm.id}
                      onChange={(e) => setCaregiverForm((f) => ({ ...f, id: e.target.value }))}
                      placeholder="e.g. CG-205"
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="cg-name" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.caregiverName')} *
                    </label>
                    <input
                      id="cg-name"
                      type="text"
                      required
                      value={caregiverForm.name}
                      onChange={(e) => setCaregiverForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Full name"
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="cg-role" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.relationRole')}
                    </label>
                    <select
                      id="cg-role"
                      value={caregiverForm.relationRole}
                      onChange={(e) => setCaregiverForm((f) => ({ ...f, relationRole: e.target.value }))}
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    >
                      <option value="family">{t('login.roleFamily')}</option>
                      <option value="nurse">{t('login.roleNurse')}</option>
                      <option value="attendant">{t('login.roleAttendant')}</option>
                      <option value="doctor">{t('login.roleDoctor')}</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="cg-shift" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.shift')}
                    </label>
                    <select
                      id="cg-shift"
                      value={caregiverForm.shift}
                      onChange={(e) => setCaregiverForm((f) => ({ ...f, shift: e.target.value }))}
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    >
                      <option value="morning">{t('login.shiftMorning')}</option>
                      <option value="afternoon">{t('login.shiftAfternoon')}</option>
                      <option value="night">{t('login.shiftNight')}</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="cg-rooms" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.assignedRooms')} *
                    </label>
                    <input
                      id="cg-rooms"
                      type="text"
                      required
                      value={caregiverForm.assignedRooms}
                      onChange={(e) => setCaregiverForm((f) => ({ ...f, assignedRooms: e.target.value }))}
                      placeholder="e.g. Rooms 201–208"
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="cg-pin" className="block text-[14px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t('login.pinLabel')}
                    </label>
                    <input
                      id="cg-pin"
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={caregiverForm.pin}
                      onChange={(e) => setCaregiverForm((f) => ({ ...f, pin: e.target.value }))}
                      placeholder={t('login.pinPlaceholder')}
                      className="w-full px-4 py-3 min-h-[48px] rounded-xl border text-[15.5px]"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="cg-btn-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[54px] text-[16.5px]"
                >
                  <span>{t('login.registerCaregiverBtn')}</span>
                  <ArrowRight size={19} aria-hidden="true" />
                </button>
              </form>
            )}
          </section>
        </div>
      </main>

      <footer
        className="border-t py-6 px-4 text-center"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
      >
        <p className="text-[14px] font-medium" style={{ color: 'var(--text-muted)' }}>
          {t('common.footerDisclaimer')}
        </p>
      </footer>
    </div>
  )
}
