import React, { useState } from 'react'
import { Save, RotateCcw, GripVertical, SlidersHorizontal, Info } from 'lucide-react'
import { GestureIcon } from '../components/GestureIcons'
import { REQUEST_TYPES, DEFAULT_GESTURES, DEFAULT_SETTINGS } from '../data/mockData'

/**
 * Screen 4: Gesture Studio (Multilingual)
 * BACKEND_HOOK: Persist saved gesture mapping & thresholds via
 * PUT /api/settings/gestures to your Python/Streamlit config store.
 */
export function GestureStudio({ gestures, settings, t, onSave, onReset }) {
  const [draftGestures, setDraftGestures] = useState(gestures)
  const [customTexts, setCustomTexts] = useState({})
  const [draftSettings, setDraftSettings] = useState(settings)
  const [draggedId, setDraggedId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)
  const [dirty, setDirty] = useState(false)

  const updateGestureMapping = (gestureId, newRequestId) => {
    setDraftGestures((prev) =>
      prev.map((g) =>
        g.id === gestureId
          ? {
              ...g,
              mappedRequestId: newRequestId,
              requestText: t(`requests.${newRequestId}.text`),
            }
          : g
      )
    )
    setCustomTexts((prev) => {
      const next = { ...prev }
      delete next[gestureId]
      return next
    })
    setDirty(true)
  }

  const updateGestureText = (gestureId, text) => {
    setCustomTexts((prev) => ({ ...prev, [gestureId]: text }))
    setDraftGestures((prev) =>
      prev.map((g) => (g.id === gestureId ? { ...g, requestText: text } : g))
    )
    setDirty(true)
  }

  const handleDrop = (targetId) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null)
      setDragOverId(null)
      return
    }
    setDraftGestures((prev) => {
      const sourceItem = prev.find((g) => g.id === draggedId)
      const targetItem = prev.find((g) => g.id === targetId)
      if (!sourceItem || !targetItem) return prev
      return prev.map((g) => {
        if (g.id === draggedId) {
          return {
            ...g,
            mappedRequestId: targetItem.mappedRequestId,
            requestText: targetItem.requestText,
          }
        }
        if (g.id === targetId) {
          return {
            ...g,
            mappedRequestId: sourceItem.mappedRequestId,
            requestText: sourceItem.requestText,
          }
        }
        return g
      })
    })
    setDraggedId(null)
    setDragOverId(null)
    setDirty(true)
  }

  const updateSetting = (key, value) => {
    setDraftSettings((prev) => ({ ...prev, [key]: Number(value) }))
    setDirty(true)
  }

  const handleSave = () => {
    onSave(draftGestures, draftSettings)
    setDirty(false)
  }

  const handleReset = () => {
    setDraftGestures(DEFAULT_GESTURES)
    setCustomTexts({})
    setDraftSettings(DEFAULT_SETTINGS)
    onReset()
    setDirty(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {t('studio.title')}
          </h1>
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            {t('studio.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="cg-btn-secondary inline-flex items-center gap-2 px-5 py-3 min-h-[52px] text-[17px]"
          >
            <RotateCcw size={18} aria-hidden="true" />
            <span>{t('common.resetDefaults')}</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="cg-btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[52px] text-[17px]"
          >
            <Save size={18} aria-hidden="true" />
            <span>{dirty ? t('common.saveDirty') : t('common.save')}</span>
          </button>
        </div>
      </div>

      <div
        className="cg-card-subtle p-4 flex items-start gap-3 text-[16px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        <Info size={20} className="shrink-0 mt-0.5" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
        <p>{t('studio.tip')}</p>
      </div>

      <section aria-labelledby="mapping-heading" className="space-y-4">
        <h2 id="mapping-heading" className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
          {t('studio.mappingTitle')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {draftGestures.map((gesture) => {
            const isDragged = draggedId === gesture.id
            const isOver = dragOverId === gesture.id && draggedId !== gesture.id
            const isNeutral = gesture.mappedRequestId === 'neutral'

            return (
              <div
                key={gesture.id}
                draggable
                onDragStart={() => setDraggedId(gesture.id)}
                onDragEnd={() => {
                  setDraggedId(null)
                  setDragOverId(null)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (dragOverId !== gesture.id) setDragOverId(gesture.id)
                }}
                onDrop={() => handleDrop(gesture.id)}
                className="cg-card p-5 space-y-4 transition-all"
                style={{
                  opacity: isDragged ? 0.6 : 1,
                  borderColor: isOver ? 'var(--brand-primary)' : undefined,
                  borderWidth: isOver ? '2px' : '1px',
                  borderStyle: isOver ? 'dashed' : 'solid',
                  backgroundColor: isOver ? 'var(--brand-tint)' : 'var(--bg-surface)',
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isNeutral ? 'var(--status-neutral-bg)' : 'var(--brand-tint)',
                        color: isNeutral ? 'var(--status-neutral-fg)' : 'var(--brand-primary)',
                      }}
                    >
                      <GestureIcon type={gesture.iconKey} size={34} />
                    </div>
                    <div>
                      <h3 className="text-[19px] font-bold" style={{ color: 'var(--text-primary)' }}>
                        {t(`gestures.${gesture.id}.name`)}
                      </h3>
                      <p className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
                        {t(`gestures.${gesture.id}.hint`)}
                      </p>
                    </div>
                  </div>
                  <span
                    className="p-2 rounded-lg cursor-grab active:cursor-grabbing shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                    aria-hidden="true"
                  >
                    <GripVertical size={20} />
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={`map-${gesture.id}`}
                    className="block text-[15px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t('studio.triggersLabel')}
                  </label>
                  <select
                    id={`map-${gesture.id}`}
                    value={gesture.mappedRequestId}
                    onChange={(e) => updateGestureMapping(gesture.id, e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[48px] rounded-xl border text-[16px]"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-primary)',
                      borderColor: 'var(--border-default)',
                    }}
                  >
                    {REQUEST_TYPES.map((rt) => (
                      <option key={rt.id} value={rt.id}>
                        {t(`requests.${rt.id}.label`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={`text-${gesture.id}`}
                    className="block text-[15px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t('studio.messageLabel')}
                  </label>
                  <input
                    id={`text-${gesture.id}`}
                    type="text"
                    value={
                      customTexts[gesture.id] !== undefined
                        ? customTexts[gesture.id]
                        : t(`requests.${gesture.mappedRequestId}.text`)
                    }
                    onChange={(e) => updateGestureText(gesture.id, e.target.value)}
                    disabled={isNeutral}
                    className="w-full px-3.5 py-2.5 min-h-[48px] rounded-xl border text-[16px] disabled:opacity-60"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      borderColor: 'var(--border-default)',
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="cg-card p-6 sm:p-8 space-y-6" aria-labelledby="sensitivity-heading">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
          >
            <SlidersHorizontal size={22} aria-hidden="true" />
          </div>
          <div>
            <h2 id="sensitivity-heading" className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('studio.sensitivityTitle')}
            </h2>
            <p className="text-[16px]" style={{ color: 'var(--text-secondary)' }}>
              {t('studio.sensitivityDesc')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="cg-card-subtle p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slider-confidence" className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('studio.sliderConfidence')}
              </label>
              <span
                className="text-[18px] font-bold tabular-nums px-3 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
              >
                {draftSettings.confidenceThreshold}%
              </span>
            </div>
            <input
              id="slider-confidence"
              type="range"
              min="50"
              max="95"
              step="5"
              value={draftSettings.confidenceThreshold}
              onChange={(e) => updateSetting('confidenceThreshold', e.target.value)}
              className="w-full h-3"
            />
            <div className="flex justify-between text-[14px]" style={{ color: 'var(--text-muted)' }}>
              <span>{t('studio.sliderConfidenceMin')}</span>
              <span>{t('studio.sliderConfidenceMax')}</span>
            </div>
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              {t('studio.sliderConfidenceNote')}
            </p>
          </div>

          <div className="cg-card-subtle p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slider-hold" className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('studio.sliderHold')}
              </label>
              <span
                className="text-[18px] font-bold tabular-nums px-3 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
              >
                {draftSettings.holdDurationSec.toFixed(1)}s
              </span>
            </div>
            <input
              id="slider-hold"
              type="range"
              min="0.8"
              max="3.5"
              step="0.1"
              value={draftSettings.holdDurationSec}
              onChange={(e) => updateSetting('holdDurationSec', e.target.value)}
              className="w-full h-3"
            />
            <div className="flex justify-between text-[14px]" style={{ color: 'var(--text-muted)' }}>
              <span>{t('studio.sliderHoldMin')}</span>
              <span>{t('studio.sliderHoldMax')}</span>
            </div>
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              {t('studio.sliderHoldNote')}
            </p>
          </div>

          <div className="cg-card-subtle p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slider-cooldown" className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('studio.sliderCooldown')}
              </label>
              <span
                className="text-[18px] font-bold tabular-nums px-3 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
              >
                {draftSettings.cooldownSec}s
              </span>
            </div>
            <input
              id="slider-cooldown"
              type="range"
              min="3"
              max="30"
              step="1"
              value={draftSettings.cooldownSec}
              onChange={(e) => updateSetting('cooldownSec', e.target.value)}
              className="w-full h-3"
            />
            <div className="flex justify-between text-[14px]" style={{ color: 'var(--text-muted)' }}>
              <span>{t('studio.sliderCooldownMin')}</span>
              <span>{t('studio.sliderCooldownMax')}</span>
            </div>
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              {t('studio.sliderCooldownNote')}
            </p>
          </div>

          <div className="cg-card-subtle p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slider-escalation" className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('studio.sliderEscalation')}
              </label>
              <span
                className="text-[18px] font-bold tabular-nums px-3 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
              >
                {draftSettings.escalationMinutes} min
              </span>
            </div>
            <input
              id="slider-escalation"
              type="range"
              min="1"
              max="10"
              step="1"
              value={draftSettings.escalationMinutes}
              onChange={(e) => updateSetting('escalationMinutes', e.target.value)}
              className="w-full h-3"
            />
            <div className="flex justify-between text-[14px]" style={{ color: 'var(--text-muted)' }}>
              <span>1 min</span>
              <span>10 min</span>
            </div>
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              {t('studio.sliderEscalationNote')}
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
