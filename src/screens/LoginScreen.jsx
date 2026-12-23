import React, { useState } from 'react'
import {
  Hand,
  UserCheck,
  HeartHandshake,
  Globe,
  Sun,
  Moon,
  ArrowRight,
  Info,
  Sparkles,
} from 'lucide-react'
import { LANGUAGES } from '../data/translations'
import heroImage from '../assets/caregesture-hero.jpg'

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

/**
 * LoginScreen — Patient & Caregiver Profile Sign-In (UI Prototype Only)
 * --------------------------------------------------------------------------
 * Allows entering:
 *  - Patient: ID, full name, room/bed, ward, age, family contact
 *  - Caregiver: ID, full name, role/relation, shift, assigned rooms, demo PIN
 *
 * Includes 1-click Demo Patient / Demo Caregiver buttons for easy presentations.
 *
 * BACKEND_HOOK: Replace local session persistence with Firebase Auth,
 * FastAPI JWT, or Streamlit auth middleware. Never store real passwords here.
 */
export function LoginScreen({ t, lang, onChangeLang, theme, onToggleTheme, onLogin, onSkip }) {
  const [tab, setTab] = useState('patient')
  const [error, setError] = useState('')

  // Patient form state
  const [patientForm, setPatientForm] = useState({
    id: DEMO_PATIENT.id,
    name: DEMO_PATIENT.name,
    room: DEMO_PATIENT.room,
    ward: DEMO_PATIENT.ward,
    age: DEMO_PATIENT.age,
    familyContact: DEMO_PATIENT.familyContact,
  })

  // Caregiver form state
  const [caregiverForm, setCaregiverForm] = useState({
    id: DEMO_CAREGIVER.id,
    name: DEMO_CAREGIVER.name,
    relationRole: DEMO_CAREGIVER.relationRole,
    shift: DEMO_CAREGIVER.shift,
    assignedRooms: DEMO_CAREGIVER.assignedRooms,
    pin: '',
  })

  const handlePatientSubmit = (e) => {
    e.preventDefault()
    if (!patientForm.id.trim() || !patientForm.name.trim() || !patientForm.room.trim()) {
      setError(t('login.requiredError'))
      return
    }
    setError('')
    onLogin({
      role: 'patient',
      id: patientForm.id.trim(),
      name: patientForm.name.trim(),
      room: patientForm.room.trim(),
      ward: patientForm.ward.trim(),
      age: patientForm.age.trim(),
      familyContact: patientForm.familyContact.trim(),
    })
  }

  const handleCaregiverSubmit = (e) => {
    e.preventDefault()
    if (!caregiverForm.id.trim() || !caregiverForm.name.trim() || !caregiverForm.assignedRooms.trim()) {
      setError(t('login.requiredError'))
      return
    }
    setError('')
    onLogin({
      role: 'caregiver',
      id: caregiverForm.id.trim(),
      name: caregiverForm.name.trim(),
      relationRole: caregiverForm.relationRole,
      shift: caregiverForm.shift,
      assignedRooms: caregiverForm.assignedRooms.trim(),
    })
  }

  const inputStyle = {
    backgroundColor: 'var(--bg-subtle)',
    color: 'var(--text-primary)',
    borderColor: 'var(--border-default)',
  }

  return (
    <div
      className="min-h-screen flex flex-col justify-between px-4 py-6 sm:px-8"
      style={{ color: 'var(--text-primary)' }}
    >
      {/* Top minimal utility bar: Brand + Language + Theme */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-primary-fg)' }}
          >
            <Hand size={24} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div>
            <p className="text-[20px] font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
              {t('brand.name')}
            </p>
            <p className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>
              {t('brand.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center rounded-xl border min-h-[44px]"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
          >
            <Globe size={16} className="ml-2.5 shrink-0" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
            <label htmlFor="login-lang" className="sr-only">
              {t('nav.languageLabel')}
            </label>
            <select
              id="login-lang"
              value={lang}
              onChange={(e) => onChangeLang(e.target.value)}
              aria-label={t('nav.languageLabel')}
              className="bg-transparent pl-1.5 pr-2 py-2 text-[15px] font-semibold cursor-pointer min-h-[42px] focus:outline-none"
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
            className="cg-btn-secondary w-11 h-11 flex items-center justify-center shrink-0"
          >
            {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Main responsive split-hero landing & sign-in layout */}
      <main className="max-w-6xl w-full mx-auto my-6 sm:my-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Calm patient & caregiver illustration + welcome pitch */}
        <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
          <div
            className="rounded-3xl overflow-hidden border-2"
            style={{
              borderColor: 'var(--border-default)',
              boxShadow: 'var(--shadow-elevated)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <img
              src={heroImage}
              alt="Smiling caregiver sitting beside a relaxed elderly patient using a gentle hand gesture with a bedside CareGesture tablet"
              className="w-full h-auto aspect-[16/9] object-cover block"
            />
          </div>

          <div className="space-y-2.5">
            <h1 className="text-[30px] sm:text-[38px] font-bold tracking-tight leading-tight" style={{ color: 'var(--text-primary)' }}>
              {t('login.title')}
            </h1>
            <p className="text-[18px] max-w-xl mx-auto lg:mx-0" style={{ color: 'var(--text-secondary)' }}>
              {t('login.subtitle')}
            </p>
          </div>

          {/* One-click quick demo entry */}
          <div className="flex flex-wrap justify-center lg:justify-start gap-2.5">
            <button
              type="button"
              onClick={() => onLogin(DEMO_PATIENT)}
              className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 min-h-[46px] text-[15px]"
            >
              <Sparkles size={16} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
              <span>{t('login.demoPatientBtn')}</span>
            </button>
            <button
              type="button"
              onClick={() => onLogin(DEMO_CAREGIVER)}
              className="cg-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 min-h-[46px] text-[15px]"
            >
              <Sparkles size={16} style={{ color: 'var(--brand-secondary)' }} aria-hidden="true" />
              <span>{t('login.demoCaregiverBtn')}</span>
            </button>
            {onSkip && (
              <button
                type="button"
                onClick={onSkip}
                className="px-3 py-2.5 min-h-[46px] rounded-xl font-semibold underline text-[15px]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('nav.signIn')} later
              </button>
            )}
          </div>
        </div>

        {/* Right: Login card with Patient / Caregiver tabs */}
        <div className="lg:col-span-6 cg-card p-6 sm:p-8 space-y-6">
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
                setError('')
              }}
              className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-[16px] sm:text-[17px] font-bold min-h-[52px] transition-all"
              style={{
                backgroundColor: tab === 'patient' ? 'var(--bg-surface)' : 'transparent',
                color: tab === 'patient' ? 'var(--brand-primary)' : 'var(--text-secondary)',
                boxShadow: tab === 'patient' ? 'var(--shadow-card)' : 'none',
              }}
            >
              <UserCheck size={20} aria-hidden="true" />
              <span>{t('login.patientTab')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'caregiver'}
              onClick={() => {
                setTab('caregiver')
                setError('')
              }}
              className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-[16px] sm:text-[17px] font-bold min-h-[52px] transition-all"
              style={{
                backgroundColor: tab === 'caregiver' ? 'var(--bg-surface)' : 'transparent',
                color: tab === 'caregiver' ? 'var(--brand-secondary)' : 'var(--text-secondary)',
                boxShadow: tab === 'caregiver' ? 'var(--shadow-card)' : 'none',
              }}
            >
              <HeartHandshake size={20} aria-hidden="true" />
              <span>{t('login.caregiverTab')}</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border p-3.5 text-[16px] font-medium"
              style={{
                backgroundColor: 'var(--status-overdue-bg)',
                borderColor: 'var(--status-overdue-border)',
                color: 'var(--status-overdue-fg)',
              }}
            >
              {error}
            </div>
          )}

          {/* Patient Login Form */}
          {tab === 'patient' && (
            <form onSubmit={handlePatientSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="pt-id" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.patientId')} *
                  </label>
                  <input
                    id="pt-id"
                    type="text"
                    required
                    value={patientForm.id}
                    onChange={(e) => setPatientForm((f) => ({ ...f, id: e.target.value }))}
                    placeholder="PT-204"
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pt-name" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.patientName')} *
                  </label>
                  <input
                    id="pt-name"
                    type="text"
                    required
                    value={patientForm.name}
                    onChange={(e) => setPatientForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pt-room" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.room')} *
                  </label>
                  <input
                    id="pt-room"
                    type="text"
                    required
                    value={patientForm.room}
                    onChange={(e) => setPatientForm((f) => ({ ...f, room: e.target.value }))}
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pt-ward" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.ward')}
                  </label>
                  <input
                    id="pt-ward"
                    type="text"
                    value={patientForm.ward}
                    onChange={(e) => setPatientForm((f) => ({ ...f, ward: e.target.value }))}
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pt-age" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.age')}
                  </label>
                  <input
                    id="pt-age"
                    type="number"
                    min="0"
                    max="120"
                    value={patientForm.age}
                    onChange={(e) => setPatientForm((f) => ({ ...f, age: e.target.value }))}
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pt-contact" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.familyContact')}
                  </label>
                  <input
                    id="pt-contact"
                    type="text"
                    value={patientForm.familyContact}
                    onChange={(e) => setPatientForm((f) => ({ ...f, familyContact: e.target.value }))}
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="cg-btn-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[56px] text-[18px] mt-2"
              >
                <span>{t('login.enterPatientBtn')}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            </form>
          )}

          {/* Caregiver Login Form */}
          {tab === 'caregiver' && (
            <form onSubmit={handleCaregiverSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="cg-id" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.caregiverId')} *
                  </label>
                  <input
                    id="cg-id"
                    type="text"
                    required
                    value={caregiverForm.id}
                    onChange={(e) => setCaregiverForm((f) => ({ ...f, id: e.target.value }))}
                    placeholder="CG-108"
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cg-name" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.caregiverName')} *
                  </label>
                  <input
                    id="cg-name"
                    type="text"
                    required
                    value={caregiverForm.name}
                    onChange={(e) => setCaregiverForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cg-role" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.relationRole')}
                  </label>
                  <select
                    id="cg-role"
                    value={caregiverForm.relationRole}
                    onChange={(e) => setCaregiverForm((f) => ({ ...f, relationRole: e.target.value }))}
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  >
                    <option value="family">{t('login.roleFamily')}</option>
                    <option value="nurse">{t('login.roleNurse')}</option>
                    <option value="attendant">{t('login.roleAttendant')}</option>
                    <option value="doctor">{t('login.roleDoctor')}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cg-shift" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.shift')}
                  </label>
                  <select
                    id="cg-shift"
                    value={caregiverForm.shift}
                    onChange={(e) => setCaregiverForm((f) => ({ ...f, shift: e.target.value }))}
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  >
                    <option value="morning">{t('login.shiftMorning')}</option>
                    <option value="afternoon">{t('login.shiftAfternoon')}</option>
                    <option value="night">{t('login.shiftNight')}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cg-rooms" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {t('login.assignedRooms')} *
                  </label>
                  <input
                    id="cg-rooms"
                    type="text"
                    required
                    value={caregiverForm.assignedRooms}
                    onChange={(e) => setCaregiverForm((f) => ({ ...f, assignedRooms: e.target.value }))}
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cg-pin" className="block text-[15px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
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
                    className="w-full px-4 py-3 min-h-[50px] rounded-xl border text-[16px]"
                    style={inputStyle}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[56px] text-[18px] mt-2 rounded-xl font-semibold transition-opacity hover:opacity-95"
                style={{ backgroundColor: 'var(--brand-secondary)', color: '#ffffff' }}
              >
                <span>{t('login.enterCaregiverBtn')}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            </form>
          )}

          {/* Clear honest prototype notice */}
          <div
            className="cg-card-subtle p-4 flex items-start gap-3 text-[14px] leading-snug"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Info size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
            <p>{t('login.prototypeNote')}</p>
          </div>
        </div>
      </main>

      <footer className="text-center pb-2">
        <p className="text-[15px] font-medium" style={{ color: 'var(--text-muted)' }}>
          {t('common.footerDisclaimer')}
        </p>
      </footer>
    </div>
  )
}
