import { useState } from 'react'
import { LIMITS } from '../../core/body/profile'
import { latestWeight } from '../../core/body/weights'
import { dayKey, daysBetween, isDayKey } from '../../core/dates/dayKey'
import { NumberInput } from '../components/NumberInput'
import { PageHeader } from '../components/PageHeader'
import { go } from '../routes'
import { useBody } from './BodyProvider'
import { keyLabel } from './format'
import { WeightChart } from './WeightChart'

/** History of weigh-ins: add one for any day, fix or delete. */
export function WeightScreen() {
  const { weights, logWeight, deleteWeight } = useBody()
  const today = dayKey(new Date())
  const [date, setDate] = useState(today)
  const [kg, setKg] = useState<number>()
  const latest = latestWeight(weights)
  const recent = latest ? weights.filter((e) => daysBetween(e.date, latest.date) <= 90) : []
  const canSave = kg !== undefined && isDayKey(date) && date <= today

  return (
    <>
      <PageHeader title="Weight" subtitle="One entry a day" onBack={() => go('me')} />
      <section className="card">
        <div className="fields">
          <label className="field">
            Date
            <input type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="field">
            Weight (kg)
            <NumberInput label="Weight to add, in kg" value={kg} decimal min={LIMITS.weightKg[0]} max={LIMITS.weightKg[1]} onChange={setKg} />
          </label>
        </div>
        <button className="primary" disabled={!canSave} onClick={() => { logWeight(date, kg!); setKg(undefined); setDate(today) }}>
          {weights.some((e) => e.date === date) ? 'Replace that day' : 'Add weight'}
        </button>
      </section>
      {recent.length > 1 && (
        <section className="card">
          <span className="muted">Last 90 days</span>
          <WeightChart entries={recent} width={320} height={120} label={`Weight from ${recent[0].kg} kg to ${latest!.kg} kg over the last 90 days`} />
        </section>
      )}
      {weights.length === 0 && <p className="card muted">No weigh-ins yet.</p>}
      {weights.length > 0 && (
        <section className="card">
          {[...weights].reverse().map((e) => (
            <div key={e.date} className="mini weight-row">
              <span className="grow">{keyLabel(e.date)} {e.date.slice(0, 4)}</span>
              <NumberInput label={`Weight on ${e.date}`} value={e.kg} decimal min={LIMITS.weightKg[0]} max={LIMITS.weightKg[1]} onChange={(value) => logWeight(e.date, value)} />
              kg
              <button className="bare muted" aria-label={`Delete ${e.date}`} onClick={() => {
                if (window.confirm(`Delete the weight for ${keyLabel(e.date)}?`)) deleteWeight(e.date)
              }}>✕</button>
            </div>
          ))}
        </section>
      )}
    </>
  )
}
