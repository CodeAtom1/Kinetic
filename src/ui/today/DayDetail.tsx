import { minutesOf, onDay } from '../../core/dashboard/summary'
import { entriesOn, totals } from '../../core/food/food'
import { MEALS } from '../../core/food/types'
import { useBody } from '../body/BodyProvider'
import { keyLabel, thousands } from '../body/format'
import { PageHeader } from '../components/PageHeader'
import { Sheet } from '../components/Sheet'
import { useFood } from '../food/FoodProvider'
import { useGym } from '../gym/GymProvider'
import { useYoga } from '../yoga/YogaProvider'
import { exerciseCount, poseCount, topSetText } from './ActivityTiles'

/** Everything logged on one day. */
export function DayDetail({ date, onClose }: { date: string; onClose(): void }) {
  const { workouts } = useGym()
  const { log: practices } = useYoga()
  const { log: food } = useFood()
  const { weights } = useBody()
  const gym = onDay(workouts, date)
  const yoga = onDay(practices, date)
  const eaten = totals(entriesOn(food, date))
  const weight = weights.find((w) => w.date === date)

  return (
    <Sheet>
      <PageHeader title={keyLabel(date)} onBack={onClose} />
      <section className="card">
        <h2>Gym</h2>
        {gym.map((w) => (
          <p key={w.id}><b>{w.name}</b><br /><span className="muted">{minutesOf(w)} min · {exerciseCount(w.exercises.length)}{topSetText(w) && ` · ${topSetText(w)}`}</span></p>
        ))}
        {!gym.length && <p className="muted">No workout.</p>}
      </section>
      <section className="card">
        <h2>Yoga</h2>
        {yoga.map((p) => (
          <p key={p.id}><b>{p.name}</b><br /><span className="muted">{minutesOf(p)} min · {poseCount(p.items.filter((i) => i.done).length)}</span></p>
        ))}
        {!yoga.length && <p className="muted">No yoga.</p>}
      </section>
      <section className="card">
        <h2>Food</h2>
        {eaten.kcal > 0 ? (
          <>
            <b>{thousands(eaten.kcal)} kcal</b>
            <span className="muted">Protein {eaten.protein} g · Carbs {eaten.carbs} g · Fat {eaten.fat} g</span>
            {MEALS.map((m) => {
              const items = entriesOn(food, date, m.id)
              return items.length > 0 && <p key={m.id}><b>{m.label}</b> · {totals(items).kcal} kcal<br /><span className="muted">{items.map((i) => i.name).join(', ')}</span></p>
            })}
          </>
        ) : <p className="muted">Nothing logged.</p>}
      </section>
      <section className="card">
        <h2>Weight</h2>
        {weight ? <b>{weight.kg} kg</b> : <p className="muted">No weigh-in.</p>}
      </section>
    </Sheet>
  )
}
