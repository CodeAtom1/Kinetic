import { useState, type ReactNode } from 'react'
import { MAX_GRAMS, MAX_QTY, nutrients, servings, type Serving } from '../../core/food/food'
import type { Dish, Portion } from '../../core/food/types'
import { NumberInput } from '../components/NumberInput'

/** The dish as it was logged, so the choices stay the same when it is edited later. */
function dishOf(portion: Portion, dish?: Dish): Pick<Dish, 'unit' | 'grams'> {
  if (dish) return dish
  if (portion.unit === 'g' || portion.unit === 'bowl') return { unit: 'serving', grams: portion.grams }
  return { unit: portion.unit, grams: portion.grams }
}

/** Serving, how many, and what that adds up to. */
export function PortionPanel({ dish, start, action, onDone, children }: {
  dish?: Dish
  /** An earlier amount, to begin from. */
  start?: Portion
  action: string
  onDone(portion: Portion): void
  children?: ReactNode
}) {
  const base = start ?? { dishId: dish!.id, name: dish!.name, per100: dish!.per100, unit: dish!.unit, grams: dish!.grams, qty: 1 }
  const options = servings(dishOf(base, dish))
  const match = options.find((o) => o.unit === base.unit && (o.unit === 'g' || o.grams === base.grams))
  // An amount that matches no choice is kept, as its weight.
  const [key, setKey] = useState(match?.key ?? 'grams')
  const [qty, setQty] = useState(match && match.key !== 'grams' ? base.qty : 1)
  const [weight, setWeight] = useState(match && match.key !== 'grams' ? 100 : Math.round(base.grams * base.qty * 10) / 10)
  const serving: Serving = options.find((o) => o.key === key)!
  const byWeight = serving.key === 'grams'
  const portion: Portion = {
    dishId: base.dishId,
    name: base.name,
    per100: base.per100,
    unit: serving.unit,
    grams: byWeight ? weight : serving.grams,
    qty: byWeight ? 1 : qty,
  }
  const total = nutrients(portion)

  return (
    <div className="card portion">
      <b className="portion-name">{base.name}</b>
      <div className="servings">
        {options.map((o) => (
          <button key={o.key} className="chip serving" aria-pressed={o.key === key} onClick={() => setKey(o.key)}>
            {o.label}
            {o.key !== 'grams' && <small>{o.grams} g</small>}
          </button>
        ))}
      </div>
      {byWeight ? (
        <div className="card-head center-items">
          <span className="muted">Weight in grams</span>
          <NumberInput label="Weight in grams" value={weight} min={1} max={MAX_GRAMS} decimal onChange={setWeight} />
        </div>
      ) : (
        <div className="card-head center-items">
          <span className="muted">How many</span>
          <div className="stepper">
            <button aria-label="Fewer" disabled={qty <= 1} onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <b>{qty}</b>
            <button aria-label="More" disabled={qty >= MAX_QTY} onClick={() => setQty(qty + 1)}>+</button>
          </div>
        </div>
      )}
      <div className="macro-tiles">
        <div><b>{Math.round(total.kcal)}</b><span>kcal</span></div>
        <div><b>{Math.round(total.protein)}</b><span>protein g</span></div>
        <div><b>{Math.round(total.carbs)}</b><span>carbs g</span></div>
        <div><b>{Math.round(total.fat)}</b><span>fat g</span></div>
      </div>
      <button className="primary big" onClick={() => onDone(portion)}>{action}</button>
      {children}
    </div>
  )
}
