import { useState } from 'react'
import { EXERCISES, MUSCLES, suggestedLabel, type Muscle } from '../../core/exercises/catalog'
import { ExThumb } from '../components/ExThumb'
import { Sheet } from '../components/Sheet'

export function ExercisePicker({ exclude, onAdd, onClose }: {
  exclude: string[]
  onAdd(ids: string[]): void
  onClose(): void
}) {
  const [muscle, setMuscle] = useState<Muscle | 'All'>('All')
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string[]>([])

  const available = EXERCISES.filter((e) => !exclude.includes(e.id))
  const q = query.trim().toLowerCase()
  const rows = available.filter(
    (e) => (muscle === 'All' || e.muscle === muscle) && (!q || `${e.name} ${e.muscle} ${e.kit}`.toLowerCase().includes(q)),
  )
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id])

  return (
    <Sheet>
      <header className="page-head">
        <button className="link" onClick={onClose}>Cancel</button>
        <h1 className="h1-small grow center">Add exercises</h1>
        <span style={{ width: 52 }} />
      </header>
      <input className="search" type="search" aria-label="Search exercises" placeholder="Search by name, muscle or equipment" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="chips scroll-x">
        {(['All', ...MUSCLES] as const).map((m) => (
          <button key={m} className="chip" aria-pressed={m === muscle} onClick={() => setMuscle(m)}>
            {m} {m === 'All' ? available.length : available.filter((e) => e.muscle === m).length}
          </button>
        ))}
      </div>
      <h2 className="section">{(muscle === 'All' ? 'All exercises' : muscle)} · {rows.length}{q ? ' matching' : ''}</h2>
      {rows.length === 0 && <p className="card muted">No exercise matches that search.</p>}
      {rows.length > 0 && (
        <div className="card list">
          {rows.map((e) => (
            <button key={e.id} className="row" aria-pressed={picked.includes(e.id)} onClick={() => toggle(e.id)}>
              <ExThumb id={e.id} size={44} />
              <span className="grow">
                <span className="row-title">{e.name}</span>
                <span className="muted">{muscle === 'All' ? `${e.muscle} · ` : ''}{e.kit} · suggested {suggestedLabel(e)}</span>
              </span>
              <span className="tick-box">{picked.includes(e.id) ? '✓' : ''}</span>
            </button>
          ))}
        </div>
      )}
      <div className="sheet-foot">
        <button className="primary big" disabled={!picked.length} onClick={() => onAdd(picked)}>
          {picked.length ? `Add ${picked.length} exercise${picked.length > 1 ? 's' : ''}` : 'Pick exercises to add'}
        </button>
      </div>
    </Sheet>
  )
}
