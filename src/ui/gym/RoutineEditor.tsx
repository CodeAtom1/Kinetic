import { useRef, useState } from 'react'
import { getExercise, suggestedLabel, suggestedReps, SUGGESTED_SETS } from '../../core/exercises/catalog'
import type { RoutineExercise, SetPlan } from '../../core/gym/types'
import { DEFAULT_ROUTINE_REST, MAX_SETS, newRoutineExercise, plannedSets } from '../../core/gym/workout'
import { newId } from '../../platform/web/device'
import { ExThumb } from '../components/ExThumb'
import { NumberInput } from '../components/NumberInput'
import { PageHeader } from '../components/PageHeader'
import { Switch } from '../components/Switch'
import { go } from '../routes'
import { ExercisePicker } from './ExercisePicker'
import { ExerciseSheet } from './ExerciseSheet'
import { useGym } from './GymProvider'

const RESTS = [
  { sec: 60, label: '60s' },
  { sec: 90, label: '90s' },
  { sec: 120, label: '2 min' },
]

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

function valueLabel(item: RoutineExercise): string {
  const exercise = getExercise(item.exerciseId)
  if (item.perSet) return `${item.perSet.length} sets, varies`
  if (item.useSuggested) return suggestedLabel(exercise)
  return `${item.sets} × ${item.reps}${exercise.unit === 'seconds' ? ' s' : ''}`
}

export function RoutineEditor({ routineId }: { routineId?: string }) {
  const { routines, saveRoutine, deleteRoutine } = useGym()
  const existing = routines.find((r) => r.id === routineId)
  const [name, setName] = useState(existing?.name ?? '')
  const [restSec, setRestSec] = useState(existing?.restSec ?? DEFAULT_ROUTINE_REST)
  const [items, setItems] = useState<RoutineExercise[]>(existing?.items ?? [])
  const [picking, setPicking] = useState(false)
  const [howTo, setHowTo] = useState<string>()
  const [changed, setChanged] = useState(false)
  const cards = useRef(new Map<string, HTMLElement>())

  const edit = (next: RoutineExercise[]) => {
    setItems(next)
    setChanged(true)
  }
  const patch = (i: number, change: Partial<RoutineExercise>) => edit(items.map((item, j) => (j === i ? { ...item, ...change } : item)))
  const patchSet = (i: number, setIndex: number, change: Partial<SetPlan>) =>
    patch(i, { perSet: items[i].perSet!.map((s, j) => (j === setIndex ? { ...s, ...change } : s)) })

  /** Moves a card while its handle is dragged. */
  const drag = (id: string) => {
    const onMove = (event: PointerEvent) => {
      setItems((current) => {
        const from = current.findIndex((x) => x.exerciseId === id)
        const to = current.findIndex((x) => {
          const box = cards.current.get(x.exerciseId)?.getBoundingClientRect()
          return box && event.clientY >= box.top && event.clientY <= box.bottom
        })
        if (to === -1 || to === from) return current
        // Swap only past the middle, so cards of different heights do not flicker.
        const box = cards.current.get(current[to].exerciseId)!.getBoundingClientRect()
        const middle = box.top + box.height / 2
        if (to > from ? event.clientY < middle : event.clientY > middle) return current
        setChanged(true)
        return move(current, from, to)
      })
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  const back = () => {
    if (changed && !window.confirm('Leave without saving your changes?')) return
    go('gym')
  }
  const save = () => {
    const fallback = items.length ? `${getExercise(items[0].exerciseId).muscle} day` : 'My routine'
    saveRoutine({
      id: existing?.id ?? newId(),
      name: name.trim() || fallback,
      restSec,
      items,
      createdAt: existing?.createdAt ?? Date.now(),
    })
    go('gym')
  }

  if (routineId && !existing) {
    return (
      <>
        <PageHeader title="Routine not found" onBack={() => go('gym')} />
      </>
    )
  }

  return (
    <>
      <PageHeader title={existing ? 'Set up routine' : 'New routine'} subtitle="Plan once, then just log at the gym" onBack={back}>
        <button className="primary pill" disabled={!items.length} onClick={save}>Save</button>
      </PageHeader>
      <section className="card">
        <label className="field">
          Routine name
          <input className="text" value={name} maxLength={60} placeholder="e.g. Chest & Triceps" onChange={(e) => { setName(e.target.value); setChanged(true) }} />
        </label>
        <div className="card-head center-items">
          <span className="muted">Rest between sets</span>
          <div className="chips">
            {RESTS.map((r) => (
              <button key={r.sec} className="chip" aria-pressed={restSec === r.sec} onClick={() => { setRestSec(r.sec); setChanged(true) }}>{r.label}</button>
            ))}
          </div>
        </div>
      </section>

      <h2 className="section">Exercises{items.length > 1 ? ' · drag to reorder' : ''}</h2>
      {items.length === 0 && (
        <p className="card muted center">Pick exercises from the full list. Each one can use the suggested sets and reps, or your own.</p>
      )}
      {items.map((item, i) => {
        const exercise = getExercise(item.exerciseId)
        const amount = exercise.unit === 'seconds' ? 'Seconds' : 'Reps'
        return (
          <section key={item.exerciseId} className="card" ref={(el) => { if (el) cards.current.set(item.exerciseId, el) }}>
            <div className="row">
              {items.length > 1 && (
                <button className="bare handle" aria-label={`Move ${exercise.name}. Drag, or use the arrow keys.`}
                  onPointerDown={() => drag(item.exerciseId)}
                  onKeyDown={(e) => {
                    const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : -1
                    if (to >= 0 && to < items.length) { e.preventDefault(); edit(move(items, i, to)) }
                  }}>⠿</button>
              )}
              <button className="bare row grow left" aria-label={`How to do ${exercise.name}`} onClick={() => setHowTo(exercise.id)}>
                <ExThumb id={exercise.id} size={40} />
                <span className="grow">
                  <span className="row-title">{exercise.name}</span>
                  <span className="muted">{exercise.kit} · {exercise.muscle}</span>
                </span>
              </button>
              <button className="bare muted" aria-label={`Remove ${exercise.name}`} onClick={() => edit(items.filter((_, j) => j !== i))}>✕</button>
            </div>
            <div className="card-head center-items">
              <label className="check">
                <input type="checkbox" checked={item.useSuggested} onChange={(e) => patch(i, {
                  useSuggested: e.target.checked,
                  sets: SUGGESTED_SETS,
                  reps: suggestedReps(exercise),
                  perSet: undefined,
                })} />
                Use suggested
              </label>
              <b className="accent">{valueLabel(item)}</b>
              <Switch label="Vary per set" checked={Boolean(item.perSet)} onChange={(on) => patch(i, on
                ? { useSuggested: false, perSet: plannedSets(item) }
                : { sets: item.perSet!.length, reps: item.perSet![0].reps, perSet: undefined })} />
            </div>
            {!item.useSuggested && !item.perSet && (
              <div className="mini">
                <span className="muted">Your own:</span>
                <NumberInput label={`Sets for ${exercise.name}`} value={item.sets} min={1} max={MAX_SETS} onChange={(sets) => patch(i, { sets })} />
                sets ×
                <NumberInput label={`${amount} for ${exercise.name}`} value={item.reps} min={1} onChange={(reps) => patch(i, { reps })} />
                {amount.toLowerCase()}
              </div>
            )}
            {item.perSet && (
              <>
                {item.perSet.map((s, n) => (
                  <div key={n} className="mini">
                    <span className="muted">Set {n + 1}</span>
                    <NumberInput label={`${amount} for set ${n + 1}`} value={s.reps} min={1} onChange={(reps) => patchSet(i, n, { reps })} />
                    {amount.toLowerCase()} ×
                    <NumberInput label={`Kilograms for set ${n + 1}`} value={s.kg} decimal onChange={(kg) => patchSet(i, n, { kg })} />
                    kg
                  </div>
                ))}
                <div className="two">
                  <button className="secondary" disabled={item.perSet.length <= 1} onClick={() => patch(i, { perSet: item.perSet!.slice(0, -1) })}>Remove set</button>
                  <button className="secondary" disabled={item.perSet.length >= MAX_SETS} onClick={() => patch(i, { perSet: [...item.perSet!, item.perSet![item.perSet!.length - 1]] })}>Add set</button>
                </div>
                <p className="muted">0 kg means: use last time's weight.</p>
              </>
            )}
          </section>
        )
      })}
      <button className="dashed" onClick={() => setPicking(true)}>+ Add exercise</button>
      {existing && (
        <button className="link danger" onClick={() => {
          if (!window.confirm(`Delete the routine "${existing.name}"? Past workouts are kept.`)) return
          deleteRoutine(existing.id)
          go('gym')
        }}>Delete routine</button>
      )}

      {picking && (
        <ExercisePicker exclude={items.map((x) => x.exerciseId)} onClose={() => setPicking(false)}
          onAdd={(ids) => { edit([...items, ...ids.map(newRoutineExercise)]); setPicking(false) }} />
      )}
      {howTo && <ExerciseSheet id={howTo} onClose={() => setHowTo(undefined)} />}
    </>
  )
}
