import React, { useEffect } from 'react'
import { CheckCircle2, Info, AlertTriangle, X, Undo2 } from 'lucide-react'

/**
 * ToastContainer — Accessible polite live region for confirmations & Undo actions.
 */
export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null

  return (
    <div
      className="fixed bottom-24 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-[400px] z-50 flex flex-col gap-3 pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const variantStyles = {
          success: {
            Icon: CheckCircle2,
            fg: 'var(--status-ack-fg)',
            bg: 'var(--bg-elevated)',
            border: 'var(--status-ack-border)',
          },
          warning: {
            Icon: AlertTriangle,
            fg: 'var(--status-pending-fg)',
            bg: 'var(--bg-elevated)',
            border: 'var(--status-pending-border)',
          },
          error: {
            Icon: AlertTriangle,
            fg: 'var(--status-overdue-fg)',
            bg: 'var(--bg-elevated)',
            border: 'var(--status-overdue-border)',
          },
          info: {
            Icon: Info,
            fg: 'var(--brand-primary)',
            bg: 'var(--bg-elevated)',
            border: 'var(--brand-primary)',
          },
        }
        const v = variantStyles[toast.variant] || variantStyles.info
        const Icon = v.Icon

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto rounded-2xl border-l-4 p-4 flex items-start gap-3"
            style={{
              backgroundColor: v.bg,
              borderColor: v.border,
              borderTopWidth: '1px',
              borderRightWidth: '1px',
              borderBottomWidth: '1px',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            <Icon size={22} className="shrink-0 mt-0.5" style={{ color: v.fg }} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-[16px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                {toast.message}
              </p>
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction()
                    onDismiss(toast.id)
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-[15px] min-h-[40px]"
                  style={{
                    backgroundColor: 'var(--brand-tint)',
                    color: 'var(--brand-primary)',
                  }}
                >
                  <Undo2 size={16} aria-hidden="true" />
                  <span>{toast.actionLabel}</span>
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-2 rounded-lg shrink-0 hover:opacity-80 min-w-[40px] min-h-[40px] flex items-center justify-center"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Modal — Accessible dialog with ESC key dismissal and clear focus contrast.
 */
export function Modal({ open, title, onClose, children, footer }) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(8, 22, 27, 0.56)', backdropFilter: 'blur(3px)' }}
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cg-modal-title"
        className="w-full max-w-lg rounded-2xl border p-6 space-y-5"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-default)',
          boxShadow: 'var(--shadow-elevated)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="cg-modal-title" className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="text-[17px]" style={{ color: 'var(--text-secondary)' }}>
          {children}
        </div>
        {footer && <div className="flex flex-wrap justify-end gap-3 pt-2">{footer}</div>}
      </div>
    </div>
  )
}
