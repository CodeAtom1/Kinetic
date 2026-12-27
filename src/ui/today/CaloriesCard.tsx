import { dailyTargets } from '../../core/body/estimate'
import { latestWeight } from '../../core/body/weights'
import { dayKey } from '../../core/dates/dayKey'
import { entriesOn, totals } from '../../core/food/food'
import { MEALS } from '../../core/food/types'
import { useBody } from '../body/BodyProvider'
import { thousands } from '../body/format'
import { useFood } from '../food/FoodProvider'
import { MEAL_COLOURS } from '../food/mealColours'
import { go } from '../routes'

export function CaloriesCard() {
  const { profile, weights } = useBody()
  const { log } = useFood()
  const targets = dailyTargets(profile, latestWeight(weights)?.kg)
  const today = dayKey(new Date())
  const eaten = totals(entriesOn(log, today))
  const meals = MEALS.map((m) => ({ ...m, kcal: totals(entriesOn(log, today, m.id)).kcal }))
  const left = targets ? targets.kcal - eaten.kcal : 0
  const macros = [
    ['Protein', eaten.protein, targets?.protein, 'var(--accent)'],
    ['Carbs', eaten.carbs, targets?.carbs, 'var(--accent2)'],
    ['Fat', eaten.fat, targets?.fat, 'var(--accent3)'],
  ] as const

  return (
    <section className="card">
      <button className="bare calories left" aria-label="Open the food diary" onClick={() => go('food')}>
        <span className="card-head">
          <span>
            <span className="muted">Calories</span>
            <span className="big-number">{thousands(eaten.kcal)} <span className="muted">{targets ? `of ${thousands(targets.kcal)} kcal` : 'kcal'}</span></span>
          </span>
          {targets && <span className={left < 0 ? 'badge over' : 'badge accent'}>{left < 0 ? `${thousands(-left)} over` : `${thousands(left)} left`}</span>}
        </span>
        <span className="meal-bar tall" role="img" aria-label={meals.map((m) => `${m.label} ${m.kcal} kcal`).join(', ')}>
          {meals.filter((m) => m.kcal > 0).map((m) => <i key={m.id} style={{ flex: m.kcal, background: MEAL_COLOURS[m.id] }} />)}
          {(left > 0 || eaten.kcal === 0) && <i style={{ flex: Math.max(left, 0) || 1 }} />}
        </span>
        <span className="legend">
          {meals.map((m) => (
            <span key={m.id}>
              <i style={m.kcal ? { background: MEAL_COLOURS[m.id] } : undefined} />
              {m.label}{m.kcal ? ` ${thousands(m.kcal)}` : ''}
            </span>
          ))}
        </span>
        <span className="macros">
          {macros.map(([name, value, target, colour]) => (
            <span key={name}>
              <span className="muted">{name}</span>
              <b>{value} <span className="muted">{target === undefined ? 'g' : `/ ${target} g`}</span></b>
              {target !== undefined && <span className="bar"><i style={{ width: `${target ? Math.min(100, (value / target) * 100) : 0}%`, background: colour }} /></span>}
            </span>
          ))}
        </span>
      </button>
      {!targets && <button className="link" onClick={() => go('me')}>Set up a daily target in Me</button>}
    </section>
  )
}
