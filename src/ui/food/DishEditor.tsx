import { useState } from 'react'
import { MAX_GRAMS } from '../../core/food/food'
import { UNITS, type Dish, type Macros, type Unit } from '../../core/food/types'
import { isDish } from '../../core/food/validate'
import { newId } from '../../platform/web/device'
import { NumberInput } from '../components/NumberInput'
import { PageHeader } from '../components/PageHeader'
import { Sheet } from '../components/Sheet'
import { useFood } from './FoodProvider'

const FIELDS = [
  { key: 'kcal', label: 'Calories (kcal)' },
  { key: 'protein', label: 'Protein (g)' },
  { key: 'carbs', label: 'Carbs (g)' },
  { key: 'fat', label: 'Fat (g)' },
] as const

const round = (n: number) => Math.round(n * 100) / 100

/** Make a dish, or correct one. Values are typed for one serving, which is how packets and recipes give them. */
export function DishEditor({ dish, name: startName = '', onClose, onSaved }: {
  dish?: Dish
  name?: string
  onClose(): void
  onSaved(dish: Dish): void
}) {
  const { own, saveDish, deleteDish } = useFood()
  const [name, setName] = useState(dish?.name ?? startName)
  const [unit, setUnit] = useState<Unit>(dish?.unit ?? 'katori')
  const [grams, setGrams] = useState(dish?.grams ?? 150)
  const [values, setValues] = useState<Partial<Macros>>(() =>
    dish
      ? {
          kcal: round((dish.per100.kcal * dish.grams) / 100),
          protein: round((dish.per100.protein * dish.grams) / 100),
          carbs: round((dish.per100.carbs * dish.grams) / 100),
          fat: round((dish.per100.fat * dish.grams) / 100),
        }
      : {},
  )
  const per100 = (n = 0) => round((n * 100) / grams)
  const next: Dish = {
    id: dish?.id ?? `own-${newId()}`,
    name: name.trim(),
    unit,
    grams,
    per100: { kcal: per100(values.kcal), protein: per100(values.protein), carbs: per100(values.carbs), fat: per100(values.fat) },
    source: 'own',
  }
  const complete = values.kcal !== undefined
  const valid = complete && isDish(next)
  const mine = dish && own.some((d) => d.id === dish.id)

  return (
    <Sheet>
      <PageHeader title={dish ? 'Edit dish' : 'New dish'} onBack={onClose} />
      <section className="card">
        <label className="field">
          Name
          <input className="text" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="fields">
          <label className="field">
            One serving is a
            <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
              {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </label>
          <label className="field">
            Weighing (g)
            <NumberInput label="Grams in one serving" value={grams} decimal min={1} max={MAX_GRAMS} onChange={setGrams} />
          </label>
        </div>
      </section>
      <section className="card">
        <span className="muted">In one {unit}</span>
        <div className="fields">
          {FIELDS.map((f) => (
            <label key={f.key} className="field">
              {f.label}
              <NumberInput label={f.label} value={values[f.key]} decimal max={20000} onChange={(n) => setValues({ ...values, [f.key]: n })} />
            </label>
          ))}
        </div>
        {complete && name.trim() && !valid && <p role="alert">Those values are too high for this weight. Check the grams.</p>}
      </section>
      <button className="primary big" disabled={!valid} onClick={() => { saveDish(next); onSaved(next) }}>Save dish</button>
      {mine && (
        <button className="link danger" onClick={() => {
          if (!window.confirm(`Remove your version of "${dish.name}"? A built-in dish goes back to its original values. Your diary is kept.`)) return
          deleteDish(dish.id)
          onClose()
        }}>Remove my version</button>
      )}
    </Sheet>
  )
}
