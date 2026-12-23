import React, { useState } from 'react'
import {
  Save,
  RotateCcw,
  GripVertical,
  SlidersHorizontal,
  Info,
} from 'lucide-react'
import { GestureIcon } from '../components/GestureIcons'
import { REQUEST_TYPES, DEFAULT_GESTURES, DEFAULT_SETTINGS } from '../data/mockData'

/**
 * Screen 4: Gesture Studio (Settings)
 * --------------------------------------------------------------------------
 * - Remap each of the 6 gestures via accessible dropdown OR drag-and-drop swap
 * - Edit patient request text per gesture
 * - 4 plain-language sliders for sensitivity & escalation timing
 * - Save and Reset to defaults with confirmation toast
 *
 * BACKEND_HOOK: Persist saved gesture mapping & thresholds via
 * PUT /api/settings/gestures to your Python/Streamlit config store.
 */
export function GestureStudio({ gestures, settings, onSave, onReset }) {
  const [draftGestures, setDraftGestures] = useState(gestures)
  const [draftSettings, setDraftSettings] = useState(settings)
  const [draggedId, setDraggedId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)
  const [dirty, setDirty] = useState(false)

  const updateGestureMapping = (gestureId, newRequestId) => {
    const reqMeta = REQUEST_TYPES.find((r) => r.id === newRequestId)
    setDraftGestures((prev) =>
      prev.map((g) =>
        g.id === gestureId
          ? {
              ...g,
              mappedRequestId: newRequestId,
              requestText: reqMeta ? reqMeta.defaultText : g.requestText,
            }
          : g
      )
    )
    setDirty(true)
  }

  const updateGestureText = (gestureId, text) => {
    setDraftGestures((prev) =>
      prev.map((g) => (g.id === gestureId ? { ...g, requestText: text } : g))
    )
    setDirty(true)
  }

  // Drag-and-drop swaps the assigned request & message between two gestures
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
    setDraftSettings(DEFAULT_SETTINGS)
    onReset()
    setDirty(false)
  }

  return (
    <div className="space-y-6">
      {/* Header + Save / Reset */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Gesture Studio
          </h1>
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            Customize which hand gesture sends each request and tune comfort timing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="cg-btn-secondary inline-flex items-center gap-2 px-5 py-3 min-h-[52px] text-[17px]"
          >
            <RotateCcw size={18} aria-hidden="true" />
            <span>Reset to defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="cg-btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[52px] text-[17px]"
          >
            <Save size={18} aria-hidden="true" />
            <span>{dirty ? 'Save changes*' : 'Save changes'}</span>
          </button>
        </div>
      </div>

      {/* Helper tip */}
      <div
        className="cg-card-subtle p-4 flex items-start gap-3 text-[16px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        <Info size={20} className="shrink-0 mt-0.5" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
        <p>
          Drag any gesture card onto another card to swap their assigned requests, or use the dropdown menu on each card for keyboard-friendly remapping.
        </p>
      </div>

      {/* 6 Gesture Mapping Cards */}
      <section aria-labelledby="mapping-heading" className="space-y-4">
        <h2 id="mapping-heading" className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
          Gesture mappings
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
                        {gesture.name}
                      </h3>
                      <p className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
                        {gesture.hint}
                      </p>
                    </div>
                  </div>
                  <span
                    className="p-2 rounded-lg cursor-grab active:cursor-grabbing shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                    title="Drag to swap request mapping"
                    aria-hidden="true"
                  >
                    <GripVertical size={20} />
                  </span>
                </div>

                {/* Dropdown remap */}
                <div className="space-y-1.5">
                  <label
                    htmlFor={`map-${gesture.id}`}
                    className="block text-[15px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Triggers request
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
                        {rt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Editable message text */}
                <div className="space-y-1.5">
                  <label
                    htmlFor={`text-${gesture.id}`}
                    className="block text-[15px] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Message sent to caregiver
                  </label>
                  <input
                    id={`text-${gesture.id}`}
                    type="text"
                    value={gesture.requestText}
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

      {/* Sensitivity & Timing Sliders (Plain-language labels) */}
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
              Sensitivity &amp; reminder timing
            </h2>
            <p className="text-[16px]" style={{ color: 'var(--text-secondary)' }}>
              Adjust these sliders to balance comfort with fewer accidental alerts.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1. Confidence threshold */}
          <div className="cg-card-subtle p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slider-confidence" className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                How sure the system must be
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
              <span>More forgiving (50%)</span>
              <span>Very strict (95%)</span>
            </div>
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              Technical equivalent: confidence threshold. Higher values reduce false alerts.
            </p>
          </div>

          {/* 2. Stability time */}
          <div className="cg-card-subtle p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slider-hold" className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                How long to hold a gesture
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
              <span>Quick (0.8s)</span>
              <span>Extra steady (3.5s)</span>
            </div>
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              Technical equivalent: stability hold time. Shorter values help tired hands.
            </p>
          </div>

          {/* 3. Cooldown */}
          <div className="cg-card-subtle p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slider-cooldown" className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                Pause before repeating the same request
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
              <span>Short pause (3s)</span>
              <span>Long pause (30s)</span>
            </div>
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              Technical equivalent: cooldown period. Prevents duplicate requests in a row.
            </p>
          </div>

          {/* 4. Escalation reminder time */}
          <div className="cg-card-subtle p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="slider-escalation" className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                Reminder time for unacknowledged requests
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
              Technical equivalent: escalation timer. Highlights and gently pulses overdue cards.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
