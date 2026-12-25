import { EXERCISES } from '../../core/exercises/catalog'
import { relativeDay } from '../../core/gym/format'
import type { Routine } from '../../core/gym/types'
import { routineLastDone } from '../../core/gym/workout'
import { newId } from '../../platform/web/device'
import { Icon } from '../components/Icon'
import { go } from '../routes'
import { useGym } from './GymProvider'
import { useStartWorkout } from './useStartWorkout'

const count = (n: number) => `${n} exercise${n === 1 ? '' : 's'}`

export function GymHome() {
  const { routines, workouts, active, saveRoutine, deleteRoutine } = useGym()
  const start = useStartWorkout()

  const clone = (routine: Routine) => {
    const names = new Set(routines.map((r) => r.name))
    let name = `${routine.name} (copy)`
    for (let n = 2; names.has(name); n++) name = `${routine.name} (copy ${n})`
    const id = newId()
    saveRoutine({ ...structuredClone(routine), id, name, createdAt: Date.now() })
    go(`gym/routine/${id}`)
  }
  const remove = (routine: Routine) => {
    if (window.confirm(`Delete the routine "${routine.name}"? Past workouts are kept.`)) deleteRoutine(routine.id)
  }

  return (
    <>
      <header className="page-head">
        <h1 className="grow">Gym</h1>
        <button className="primary pill" onClick={() => go('gym/routine')}>+ New routine</button>
      </header>
      <button className="search-button" onClick={() => go('gym/exercises')}>
        <Icon path="M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM16.5 16.5L21 21" size={18} />
        Search {EXERCISES.length} exercises
      </button>
      {active && (
        <button className="primary big" onClick={() => go('gym/workout')}>Resume {active.name}</button>
      )}
      <button className="dashed" onClick={() => start()}>Start an empty workout</button>

      <h2 className="section">My routines</h2>
      {routines.length === 0 && <p className="card muted">No routines yet. Tap "+ New routine" to make one.</p>}
      {routines.map((r) => {
        const last = routineLastDone(workouts, r.id)
        return (
          <section key={r.id} className="card routine">
            <div className="row">
              <div className="grow">
                <span className="row-title">{r.name}</span>
                <span className="muted">{count(r.items.length)}{last ? ` · last done ${relativeDay(last, Date.now())}` : ''}</span>
              </div>
              <button className="primary pill" onClick={() => start(r)}>Start</button>
            </div>
            <div className="routine-actions">
              <button className="link" aria-label={`Edit ${r.name}`} onClick={() => go(`gym/routine/${r.id}`)}>Edit</button>
              <button className="link" aria-label={`Clone ${r.name}`} onClick={() => clone(r)}>Clone</button>
              <button className="link danger" aria-label={`Delete ${r.name}`} onClick={() => remove(r)}>Delete</button>
            </div>
          </section>
        )
      })}
      <button className="secondary" onClick={() => go('gym/history')}>Past workouts · {workouts.length}</button>
    </>
  )
}
