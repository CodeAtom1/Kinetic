import { useState } from 'react'
import { portionLabel, recentPortions, searchDishes, totals } from '../../core/food/food'
import { MEALS, type Dish, type Meal, type Portion } from '../../core/food/types'
import { searchOnline } from '../../platform/web/foodSearch'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'
import { DishEditor } from './DishEditor'
import { useFood } from './FoodProvider'
import { PortionPanel } from './PortionPanel'

const LIMIT = 30

type Picked = { dish?: Dish; start?: Portion }
type Online = { query: string; state: 'searching' | 'failed' | 'done'; dishes: Dish[] }

export function AddFood({ date, meal, onClose }: { date: string; meal: Meal; onClose(): void }) {
  const { dishes, log, savedMeals, add, saveDish, deleteMeal } = useFood()
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<Picked>()
  const [editing, setEditing] = useState<{ dish?: Dish }>()
  const [online, setOnline] = useState<Online>()
  const label = MEALS.find((m) => m.id === meal)!.label.toLowerCase()
  const q = query.trim()
  const found = q ? searchDishes(dishes, q) : []
  const recent = q ? [] : recentPortions(log)

  const done = (portions: Portion[]) => {
    add(date, meal, portions)
    onClose()
  }
  const lookOnline = () => {
    setOnline({ query: q, state: 'searching', dishes: [] })
    searchOnline(q).then(
      (result) => setOnline({ query: q, state: 'done', dishes: result }),
      () => setOnline({ query: q, state: 'failed', dishes: [] }),
    )
  }
  const row = (key: string, name: string, detail: string, kcal: number, onClick: () => void) => (
    <button key={key} className="row" onClick={onClick}>
      <span className="grow">
        <span className="row-title">{name}</span>
        <span className="muted">{detail}</span>
      </span>
      <b>{Math.round(kcal)}</b>
    </button>
  )
  const dishRow = (d: Dish) =>
    row(d.id, d.name, `1 ${d.unit} · ${d.grams} g${d.source === 'own' ? ' · yours' : ''}`, (d.per100.kcal * d.grams) / 100, () => setPicked({ dish: d }))
  const results = online?.query === q ? online : undefined

  if (picked) {
    const dish = picked.dish ?? dishes.find((d) => d.id === picked.start!.dishId)
    return (
      <Sheet>
        <header className="page-head">
          <button className="link" onClick={() => setPicked(undefined)}>Back</button>
          <h1 className="h1-small grow center">Add to {label}</h1>
          <span style={{ width: 32 }} />
        </header>
        <PortionPanel key={dish?.id ?? picked.start!.dishId} dish={dish} start={picked.start} action={`Add to ${label}`}
          onDone={(portion) => {
            // Keep what came from online, so it can be found again without a connection.
            if (dish?.source === 'online') saveDish(dish)
            done([portion])
          }}>
          {dish && <button className="link" onClick={() => setEditing({ dish })}>Values look wrong? Edit this dish</button>}
          <p className="muted">
            {dish?.source === 'online' ? 'From Open Food Facts, entered by volunteers. Check the packet.'
              : dish?.source === 'own' ? 'Your values.'
              : 'Estimated values for typical home cooking.'}
          </p>
        </PortionPanel>
        {editing && <DishEditor dish={editing.dish} onClose={() => setEditing(undefined)} onSaved={(saved) => { setEditing(undefined); setPicked({ dish: saved }) }} />}
      </Sheet>
    )
  }

  return (
    <Sheet>
      <header className="page-head">
        <button className="link" onClick={onClose}>Cancel</button>
        <h1 className="h1-small grow center">Add to {label}</h1>
        <span style={{ width: 46 }} />
      </header>
      <input className="search" type="search" enterKeyHint="search" aria-label="Search dishes" placeholder="Search dishes, e.g. dal" value={query} onChange={(e) => setQuery(e.target.value)} />

      {!q && savedMeals.length > 0 && (
        <>
          <h2 className="section">Saved meals</h2>
          <div className="card list">
            {savedMeals.map((m) => (
              <div key={m.id} className="row">
                <button className="bare grow left" aria-label={`Add ${m.name}`} onClick={() => done(m.items)}>
                  <span className="row-title">{m.name}</span>
                  <span className="muted">{m.items.map((i) => i.name).join(', ')} · {totals(m.items).kcal} kcal</span>
                </button>
                <button className="bare muted" aria-label={`Delete saved meal ${m.name}`} onClick={() => {
                  if (window.confirm(`Delete the saved meal "${m.name}"?`)) deleteMeal(m.id)
                }}>✕</button>
              </div>
            ))}
          </div>
        </>
      )}
      {recent.length > 0 && (
        <>
          <h2 className="section">Recent</h2>
          <div className="card list">
            {recent.map((p) => row(p.dishId, p.name, portionLabel(p), totals([p]).kcal, () => setPicked({ start: p })))}
          </div>
        </>
      )}
      {!q && recent.length === 0 && <p className="card muted">Type to search {dishes.length} dishes. Ones you log will show here.</p>}

      {q && (
        <>
          <h2 className="section">Dishes · {found.length}</h2>
          {found.length > 0 && <div className="card list">{found.slice(0, LIMIT).map(dishRow)}</div>}
          {found.length === 0 && <p className="card muted">Nothing in your list matches.</p>}
          {results?.state !== 'done' && (
            <button className="secondary" disabled={results?.state === 'searching'} onClick={lookOnline}>
              <Icon path="M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM16.5 16.5L21 21" size={16} />{' '}
              {results?.state === 'searching' ? 'Searching…' : 'Search packaged foods online'}
            </button>
          )}
          {results?.state === 'failed' && <p className="card" role="alert">Could not reach Open Food Facts. Check your connection and try again in a minute.</p>}
          {results?.state === 'done' && (
            <>
              <h2 className="section">Packaged foods online · {results.dishes.length}</h2>
              {results.dishes.length > 0 ? <div className="card list">{results.dishes.map(dishRow)}</div> : <p className="card muted">No match there either.</p>}
              <p className="muted">Data from <a href="https://openfoodfacts.org" target="_blank" rel="noreferrer">Open Food Facts</a> (ODbL). Check the packet: entries can be wrong, including whether they are vegetarian.</p>
            </>
          )}
          {!results && <p className="muted center">Online search sends your search words to Open Food Facts.</p>}
        </>
      )}
      <button className="dashed" onClick={() => setEditing({})}>+ Add your own dish</button>
      {editing && <DishEditor name={q} onClose={() => setEditing(undefined)} onSaved={(saved) => { setEditing(undefined); setPicked({ dish: saved }) }} />}
    </Sheet>
  )
}
