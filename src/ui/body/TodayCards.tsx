import { bmi } from '../../core/body/estimate'
import { latestWeight, weightChange } from '../../core/body/weights'
import { daysBetween } from '../../core/dates/dayKey'
import { Card } from '../components/Card'
import { go } from '../routes'
import { useBody } from './BodyProvider'
import { keyLabel, signed } from './format'
import { WeightChart } from './WeightChart'

export function WeightCard() {
  const { profile, weights } = useBody()
  const latest = latestWeight(weights)
  const change = weightChange(weights)
  const recent = latest ? weights.filter((e) => daysBetween(e.date, latest.date) <= 30) : []
  const showBmi = latest && profile.heightCm && !(profile.age !== undefined && profile.age < 18)
  const details = [
    change && `${signed(change.kg)} kg ${change.days >= 7 && change.days <= 10 ? 'this week' : `since ${keyLabel(change.since)}`}`,
    showBmi && `BMI ${bmi(latest.kg, profile.heightCm!)}`,
  ].filter(Boolean)

  return (
    <Card title="Weight">
      {latest ? (
        <button className="bare weight-card" aria-label="Open weight history" onClick={() => go('me/weight')}>
          <span className="grow left">
            <span className="big-number">{latest.kg} <span className="muted">kg</span></span>
            <span className="accent">{details.join(' · ')}</span>
          </span>
          <WeightChart entries={recent} width={120} height={48} label="Weight over the last 30 days" />
        </button>
      ) : (
        <>
          <p className="muted">No weigh-ins yet.</p>
          <button className="secondary" onClick={() => go('me/weight')}>Add your weight</button>
        </>
      )}
    </Card>
  )
}
