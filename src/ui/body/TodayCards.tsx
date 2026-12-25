import { bmi, dailyTargets } from '../../core/body/estimate'
import { latestWeight, weightChange } from '../../core/body/weights'
import { daysBetween } from '../../core/dates/dayKey'
import { Card } from '../components/Card'
import { go } from '../routes'
import { useBody } from './BodyProvider'
import { keyLabel, signed, thousands } from './format'
import { WeightChart } from './WeightChart'

export function CaloriesCard() {
  const { profile, weights } = useBody()
  const targets = dailyTargets(profile, latestWeight(weights)?.kg)
  return (
    <Card title="Calories">
      {targets ? (
        <>
          <div className="target-kcal">{thousands(targets.kcal)} kcal</div>
          <p className="muted">Daily target · Protein {targets.protein} g · Carbs {targets.carbs} g · Fat {targets.fat} g</p>
          <p className="muted">Food logging arrives in a later milestone.</p>
        </>
      ) : (
        <>
          <p className="muted">Add your details to get a daily target.</p>
          <button className="secondary" onClick={() => go('me')}>Set up in Me</button>
        </>
      )}
    </Card>
  )
}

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
