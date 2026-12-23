import React, { useState } from 'react'
import { BarChart3, Info, AlertCircle, ShieldAlert } from 'lucide-react'
import { SampleDataBadge } from '../components/StatusComponents'
import { SAMPLE_MODEL_RESULTS } from '../data/mockData'

/**
 * Screen 6: Evaluation / Model Results (for project demo)
 * --------------------------------------------------------------------------
 * Every single metric, matrix cell, bar chart value, and tile below is
 * strictly SAMPLE DATA clearly marked with badges and a top disclaimer.
 *
 * BACKEND_HOOK: Load real metrics JSON exported by your Python evaluation
 * notebook (scikit-learn classification_report & confusion_matrix).
 */
export function ModelResults() {
  const data = SAMPLE_MODEL_RESULTS
  const [hoveredCell, setHoveredCell] = useState(null)
  const [selectedMetric, setSelectedMetric] = useState('accuracy')

  const kpiCards = [
    { key: 'accuracy', label: 'Accuracy', value: `${data.summary.accuracy}%`, desc: 'Overall correct gesture matches' },
    { key: 'precision', label: 'Precision', value: `${data.summary.precision}%`, desc: 'Sent alerts that matched intent' },
    { key: 'recall', label: 'Recall', value: `${data.summary.recall}%`, desc: 'Intended gestures captured' },
    { key: 'f1', label: 'F1 Score', value: `${data.summary.f1}%`, desc: 'Balance of precision and recall' },
  ]

  const metricsOptions = [
    { id: 'accuracy', label: 'Accuracy' },
    { id: 'precision', label: 'Precision' },
    { id: 'recall', label: 'Recall' },
    { id: 'f1', label: 'F1' },
  ]

  const maxMatrixVal = Math.max(...data.confusionMatrix.flat())

  // Color intensity for confusion matrix cells (medical teal diagonal, soft amber off-diagonal)
  const getCellStyle = (val, isDiagonal) => {
    const ratio = maxMatrixVal > 0 ? val / maxMatrixVal : 0
    if (isDiagonal) {
      return {
        backgroundColor: `rgba(13, 110, 122, ${0.22 + ratio * 0.72})`,
        color: ratio > 0.55 ? '#ffffff' : 'var(--text-primary)',
      }
    }
    if (val === 0) {
      return {
        backgroundColor: 'var(--bg-subtle)',
        color: 'var(--text-muted)',
      }
    }
    return {
      backgroundColor: `rgba(217, 138, 11, ${0.14 + Math.min(0.30, val / 14)})`,
      color: 'var(--text-primary)',
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Model Evaluation Results
            </h1>
            <SampleDataBadge />
          </div>
          <p className="text-[18px]" style={{ color: 'var(--text-secondary)' }}>
            Demo layout showing how trained gesture classifier results will appear.
          </p>
        </div>
      </div>

      {/* Prominent sample data disclaimer */}
      <div
        role="note"
        className="rounded-2xl border p-4 sm:p-5 flex items-start gap-3.5"
        style={{
          backgroundColor: 'var(--status-pending-bg)',
          borderColor: 'var(--status-pending-border)',
          color: 'var(--status-pending-fg)',
        }}
      >
        <Info size={22} className="shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-[17px] font-bold">Placeholder sample data — not real evaluation results</p>
          <p className="text-[16px]" style={{ color: 'var(--text-primary)' }}>
            Every number, heatmap cell, and chart bar on this page uses illustrative sample data for the UI demo. Connect your Python/scikit-learn evaluation JSON to display real metrics.
          </p>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section aria-label="Classification metrics (sample data)" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div key={card.key} className="cg-card p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[16px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {card.label}
              </span>
              <SampleDataBadge />
            </div>
            <p className="text-[38px] font-bold leading-none tabular-nums" style={{ color: 'var(--brand-primary)' }}>
              {card.value}
            </p>
            <p className="text-[15px]" style={{ color: 'var(--text-muted)' }}>
              {card.desc}
            </p>
          </div>
        ))}
      </section>

      {/* Missed-request & False-alert tiles */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-label="Safety-focused error rates (sample data)">
        <div className="cg-card p-5 sm:p-6 flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--status-overdue-bg)', color: 'var(--status-overdue-fg)' }}
          >
            <AlertCircle size={28} aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                Missed-request rate
              </h2>
              <SampleDataBadge />
            </div>
            <p className="text-[34px] font-bold leading-none tabular-nums" style={{ color: 'var(--status-overdue-fg)' }}>
              {data.summary.missedRequestRate}%
            </p>
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              Share of intended patient requests predicted as neutral/idle (false negatives).
            </p>
          </div>
        </div>

        <div className="cg-card p-5 sm:p-6 flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--status-pending-bg)', color: 'var(--status-pending-fg)' }}
          >
            <ShieldAlert size={28} aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                False-alert rate
              </h2>
              <SampleDataBadge />
            </div>
            <p className="text-[34px] font-bold leading-none tabular-nums" style={{ color: 'var(--status-pending-fg)' }}>
              {data.summary.falseAlertRate}%
            </p>
            <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
              Share of relaxed/idle poses that accidentally triggered a request alert.
            </p>
          </div>
        </div>
      </section>

      {/* Confusion Matrix Heatmap + Model Comparison Bar Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Confusion Matrix Heatmap */}
        <section className="xl:col-span-7 cg-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
                Confusion matrix heatmap
              </h2>
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                Rows = actual gesture, columns = predicted gesture ({data.selectedModel})
              </p>
            </div>
            <SampleDataBadge />
          </div>

          <div className="overflow-x-auto pb-2">
            <table className="w-full min-w-[520px] border-separate border-spacing-1.5 text-center">
              <thead>
                <tr>
                  <th className="p-2 text-[13px] font-semibold text-left" style={{ color: 'var(--text-muted)' }}>
                    Actual ↓ / Pred →
                  </th>
                  {data.labels.map((lbl) => (
                    <th key={lbl} className="p-2 text-[13px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {lbl}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.confusionMatrix.map((row, rIdx) => (
                  <tr key={data.labels[rIdx]}>
                    <th className="p-2 text-[14px] font-semibold text-left whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
                      {data.labels[rIdx]}
                    </th>
                    {row.map((val, cIdx) => {
                      const isDiag = rIdx === cIdx
                      const cellStyle = getCellStyle(val, isDiag)
                      const isHovered = hoveredCell?.r === rIdx && hoveredCell?.c === cIdx
                      return (
                        <td
                          key={`${rIdx}-${cIdx}`}
                          onMouseEnter={() =>
                            setHoveredCell({
                              r: rIdx,
                              c: cIdx,
                              actual: data.labels[rIdx],
                              pred: data.labels[cIdx],
                              val,
                            })
                          }
                          onMouseLeave={() => setHoveredCell(null)}
                          className="rounded-lg p-3 text-[15px] font-bold tabular-nums transition-transform cursor-default"
                          style={{
                            ...cellStyle,
                            outline: isHovered ? '2px solid var(--text-primary)' : 'none',
                          }}
                          title={`Actual: ${data.labels[rIdx]}, Predicted: ${data.labels[cIdx]} — ${val} (sample data)`}
                        >
                          {val}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[14px] min-h-[28px]" style={{ color: 'var(--text-secondary)' }}>
            {hoveredCell ? (
              <span>
                Actual <strong>{hoveredCell.actual}</strong> → Predicted <strong>{hoveredCell.pred}</strong>:{' '}
                <strong>{hoveredCell.val}</strong> (sample data)
              </span>
            ) : (
              <span>Hover any cell to inspect true vs. predicted counts.</span>
            )}
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded" style={{ backgroundColor: 'rgba(13, 110, 122, 0.85)' }} />
                Correct match
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded" style={{ backgroundColor: 'rgba(217, 138, 11, 0.45)' }} />
                Confusion
              </span>
            </div>
          </div>
        </section>

        {/* Model Comparison Bar Chart (KNN, SVM, Random Forest) */}
        <section className="xl:col-span-5 cg-card p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BarChart3 size={22} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
              <h2 className="text-[22px] font-bold" style={{ color: 'var(--text-primary)' }}>
                Model comparison
              </h2>
            </div>
            <SampleDataBadge />
          </div>

          {/* Metric selector pills */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose metric to compare">
            {metricsOptions.map((opt) => {
              const active = selectedMetric === opt.id
              return (
                <button
                  key={opt.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedMetric(opt.id)}
                  className="px-3.5 py-2 rounded-xl text-[15px] font-semibold min-h-[42px] border transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                    color: active ? 'var(--brand-primary-fg)' : 'var(--text-secondary)',
                    borderColor: active ? 'var(--brand-primary)' : 'var(--border-default)',
                  }}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          {/* Horizontal accessible bar chart */}
          <div className="space-y-5 flex-1 flex flex-col justify-center">
            {data.modelComparison.map((model) => {
              const val = model[selectedMetric]
              const isBest =
                val === Math.max(...data.modelComparison.map((m) => m[selectedMetric]))
              return (
                <div key={model.name} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[17px] font-bold" style={{ color: 'var(--text-primary)' }}>
                      {model.name}
                      {isBest && (
                        <span
                          className="ml-2 text-[12px] font-semibold px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: 'var(--status-ack-bg)', color: 'var(--status-ack-fg)' }}
                        >
                          Highest sample
                        </span>
                      )}
                    </span>
                    <span className="text-[18px] font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      {val}%
                    </span>
                  </div>
                  <div
                    className="w-full h-9 rounded-xl overflow-hidden border"
                    style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
                  >
                    <div
                      className="h-full rounded-r-xl transition-all duration-300"
                      style={{
                        width: `${val}%`,
                        backgroundColor: isBest ? 'var(--brand-primary)' : 'var(--brand-secondary)',
                      }}
                      aria-label={`${model.name} ${selectedMetric}: ${val}% (sample data)`}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <p className="text-[14px] pt-2 border-t" style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
            Comparison values are placeholder <strong>sample data</strong> for KNN, SVM, and Random Forest.
          </p>
        </section>
      </div>
    </div>
  )
}
