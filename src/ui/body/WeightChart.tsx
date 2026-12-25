import type { WeightEntry } from '../../core/body/weights'
import { daysBetween } from '../../core/dates/dayKey'

/** A line through the weigh-ins, spaced by date. */
export function WeightChart({ entries, width, height, label }: { entries: WeightEntry[]; width: number; height: number; label: string }) {
  if (entries.length < 2) return null
  const pad = 5
  const first = entries[0].date
  const span = daysBetween(first, entries[entries.length - 1].date) || 1
  const kgs = entries.map((e) => e.kg)
  const low = Math.min(...kgs)
  const range = Math.max(...kgs) - low || 1
  const points = entries.map((e) => [
    pad + (daysBetween(first, e.date) / span) * (width - 2 * pad),
    pad + (1 - (e.kg - low) / range) * (height - 2 * pad),
  ])
  const [endX, endY] = points[points.length - 1]
  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={label}>
      <polyline points={points.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={endX} cy={endY} r="4" fill="var(--accent)" />
    </svg>
  )
}
