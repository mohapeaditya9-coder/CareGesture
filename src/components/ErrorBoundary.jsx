import React from 'react'
import { AlertTriangle } from 'lucide-react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-6"
          style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          <div className="cg-card max-w-md w-full p-8 text-center space-y-4">
            <div
              className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--status-overdue-bg)', color: 'var(--status-overdue-fg)' }}
            >
              <AlertTriangle size={28} aria-hidden="true" />
            </div>
            <h1 className="text-[22px] font-bold">Something went wrong</h1>
            <p className="text-[17px]" style={{ color: 'var(--text-secondary)' }}>
              Please refresh the page to reset the CareGesture prototype.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cg-btn-primary px-6 py-3 min-h-[52px] text-[17px]"
            >
              Reload prototype
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
