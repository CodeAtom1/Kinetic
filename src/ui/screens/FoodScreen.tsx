import { useState } from 'react'
import { dailyTargets } from '../../core/body/estimate'
import { latestWeight } from '../../core/body/weights'
import { dayKey, daysBetween } from '../../core/dates/dayKey'
import { entriesOn, portionLabel, previousMeal, totals } from '../../core/food/food'
import { MEALS, type FoodEntry, type Meal } from '../../core/food/types'
import { useBody } from '../body/BodyProvider'
import { keyLabel, thousands } from '../body/format'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'
import { AddFood } from '../food/AddFood'
import { useFood } from '../food/FoodProvider'
import { PortionPanel } from '../food/PortionPanel'
import { go } from '../routes'

const MEAL_COLOURS: Record<Meal, string> = { breakfast: 'var(--accent2)', lunch: 'var(--accent)', snack: 'var(--accent3)', dinner: 'color-mix(in srgb, var(--accent2) 45%, var(--accent))' }

const shift = (key: string, days: number) => {
  const date = new Date(`${key}T12:00:00`)
  date.setDate(date.getDate() + days)
  return dayKey(date)
}

function Summary({ date }: { date: string }) {
  const { log } = useFood()
  const { profile, weights } = useBody()
  const targets = dailyTargets(profile, latestWeight(weights)?.kg)
  const day = totals(entriesOn(log, date))
  const byMeal = MEALS.map((m) => ({ ...m, kcal: totals(entriesOn(log, date, m.id)).kcal }))
  const left = targets ? targets.kcal - day.kcal : 0
  const room = Math.max(left, 0)
  const macros = [
    ['Protein', day.protein, targets?.protein],
    ['Carbs', day.carbs, targets?.carbs],
    ['Fat', day.fat, targets?.fat],
  ] as const

  return (
    <section className="card">
      <div className="card-head">
        <span className="big-number">{thousands(day.kcal)} <span className="muted">{targets ? `of ${thousands(targets.kcal)} kcal` : 'kcal'}</span></span>
        {targets && <span className={left < 0 ? 'over' : 'accent'}>{left < 0 ? `${thousands(-left)} over` : `${thousands(left)} left`}</span>}
      </div>
      <div className="meal-bar" role="img" aria-label={byMeal.map((m) => `${m.label} ${m.kcal} kcal`).join(', ')}>
        {byMeal.filter((m) => m.kcal > 0).map((m) => <i key={m.id} style={{ flex: m.kcal, background: MEAL_COLOURS[m.id] }} />)}
        {(room > 0 || day.kcal === 0) && <i style={{ flex: room || 1, background: 'transparent' }} />}
      </div>
      <div className="macro-line">
        {macros.map(([name, eaten, target]) => <span key={name}>{name} <b>{target === undefined ? eaten : `${eaten}/${target}`} g</b></span>)}
      </div>
      {!targets && <button className="link" onClick={() => go('me')}>Set up your daily target in Me</button>}
    </section>
  )
}

export function FoodScreen() {
  const { log, add, change, remove, saveMeal, dishes } = useFood()
  const today = dayKey(new Date())
  const [date, setDate] = useState(today)
  const [adding, setAdding] = useState<Meal>()
  const [editing, setEditing] = useState<FoodEntry>()
  const age = daysBetween(date, today)

  const keep = (meal: Meal, label: string) => {
    const name = window.prompt('Name this meal', `Usual ${label.toLowerCase()}`)?.trim()
    if (name) saveMeal(name.slice(0, 60), entriesOn(log, date, meal))
  }

  return (
    <>
      <h1>Food</h1>
      <div className="day-nav">
        <button className="round" aria-label="Previous day" onClick={() => setDate(shift(date, -1))}><Icon path="M15 6l-6 6 6 6" size={18} /></button>
        <div className="center">
          <b>{age === 0 ? 'Today' : age === 1 ? 'Yesterday' : keyLabel(date)}</b>
          {age < 2 && <div className="muted">{keyLabel(date)}</div>}
        </div>
        <button className="round" aria-label="Next day" disabled={age <= 0} onClick={() => setDate(shift(date, 1))}><Icon path="M9 6l6 6-6 6" size={18} /></button>
      </div>
      <Summary date={date} />

      {MEALS.map((meal) => {
        const items = entriesOn(log, date, meal.id)
        const before = items.length ? undefined : previousMeal(log, date, meal.id)
        return (
          <section key={meal.id} className="card meal">
            <div className="row meal-head">
              <span className="meal-dot" style={{ background: MEAL_COLOURS[meal.id] }} />
              <h2>{meal.label}</h2>
              <span className="muted grow">{items.length > 0 && `${totals(items).kcal} kcal`}</span>
              <button className="round add" aria-label={`Add to ${meal.label}`} onClick={() => setAdding(meal.id)}><Icon path="M12 5v14M5 12h14" size={18} /></button>
            </div>
            {items.map((e) => (
              <button key={e.id} className="row food-row" onClick={() => setEditing(e)}>
                <span className="grow left">
                  <span>{e.name}</span>
                  <span className="muted">{portionLabel(e)}</span>
                </span>
                <b>{totals([e]).kcal}</b>
              </button>
            ))}
            {items.length === 0 && !before && <p className="muted">Nothing logged yet.</p>}
            {before && (
              <button className="link left" onClick={() => add(date, meal.id, before.items)}>
                Same as {daysBetween(before.date, date) === 1 ? 'the day before' : keyLabel(before.date)}: {before.items.map((i) => i.name).join(', ')} · {totals(before.items).kcal} kcal
              </button>
            )}
            {items.length > 0 && <button className="link muted end" onClick={() => keep(meal.id, meal.label)}>Save as a meal</button>}
          </section>
        )
      })}

      {adding && <AddFood date={date} meal={adding} onClose={() => setAdding(undefined)} />}
      {editing && (
        <Sheet>
          <header className="page-head">
            <button className="link" onClick={() => setEditing(undefined)}>Cancel</button>
            <h1 className="h1-small grow center">Change amount</h1>
            <span style={{ width: 46 }} />
          </header>
          <PortionPanel dish={dishes.find((d) => d.id === editing.dishId)} start={editing} action="Save"
            onDone={(portion) => {
              change({ ...editing, ...portion })
              setEditing(undefined)
            }}>
            <button className="link danger" onClick={() => { remove(editing.id); setEditing(undefined) }}>Remove from diary</button>
          </PortionPanel>
        </Sheet>
      )}
    </>
  )
}
