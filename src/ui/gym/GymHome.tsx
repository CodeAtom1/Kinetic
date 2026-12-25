import { useState } from 'react'
import { EXERCISES, getExercise, suggestedLabel, suggestedReps, SUGGESTED_SETS } from '../../core/exercises/catalog'
import { relativeDay } from '../../core/gym/format'
import { LIBRARY, SPLITS, type LibraryRoutine, type Split } from '../../core/gym/library'
import type { RoutineExercise } from '../../core/gym/types'
import { DEFAULT_ROUTINE_REST, newRoutineExercise, routineLastDone } from '../../core/gym/workout'
import { newId } from '../../platform/web/device'
import { ExThumb } from '../components/ExThumb'
import { Icon } from '../components/Icon'
import { NumberInput } from '../components/NumberInput'
import { go } from '../routes'
import { ExerciseSheet } from './ExerciseSheet'
import { useGym } from './GymProvider'
import { useStartWorkout } from './useStartWorkout'

const count = (n: number) => `${n} exercise${n === 1 ? '' : 's'}`

function LibraryDetail({ routine, onHowTo }: { routine: LibraryRoutine; onHowTo(id: string): void }) {
  const { routines, saveRoutine } = useGym()
  const start = useStartWorkout()
  const [items, setItems] = useState<RoutineExercise[]>(() => routine.exerciseIds.map(newRoutineExercise))
  const [saved, setSaved] = useState(false)
  const patch = (i: number, change: Partial<RoutineExercise>) => {
    setSaved(false)
    setItems(items.map((item, j) => (j === i ? { ...item, ...change } : item)))
  }
  const mine = routines.find((r) => r.name === routine.name)
  const already = saved || Boolean(mine)

  return (
    <section className="card card-open">
      <div className="card-head">
        <div>
          <div className="row-title">{routine.name}</div>
          <div className="muted">{routine.split} · {count(items.length)} · about {items.length * 10} min</div>
        </div>
      </div>
      {items.map((item, i) => {
        const exercise = getExercise(item.exerciseId)
        return (
          <div key={item.exerciseId} className="row row-line">
            <button className="bare" aria-label={`How to do ${exercise.name}`} onClick={() => onHowTo(exercise.id)}>
              <ExThumb id={exercise.id} size={40} />
            </button>
            <div className="grow">
              <div className="row-title">{exercise.name}</div>
              <label className="check">
                <input type="checkbox" checked={item.useSuggested} onChange={(e) => patch(i, { useSuggested: e.target.checked, sets: SUGGESTED_SETS, reps: suggestedReps(exercise) })} />
                Use suggested sets and reps
              </label>
            </div>
            {item.useSuggested ? (
              <b>{suggestedLabel(exercise)}</b>
            ) : (
              <div className="mini">
                <NumberInput label={`Sets for ${exercise.name}`} value={item.sets} min={1} max={20} onChange={(sets) => patch(i, { sets })} />
                ×
                <NumberInput label={`Reps for ${exercise.name}`} value={item.reps} min={1} onChange={(reps) => patch(i, { reps })} />
              </div>
            )}
          </div>
        )
      })}
      <div className="two">
        <button className="secondary" disabled={already} onClick={() => {
          saveRoutine({ id: newId(), name: routine.name, restSec: DEFAULT_ROUTINE_REST, items, createdAt: Date.now() })
          setSaved(true)
        }}>{already ? 'In my routines' : 'Save to my routines'}</button>
        <button className="primary" onClick={() => start({ id: mine?.id, name: routine.name, items })}>Start now</button>
      </div>
    </section>
  )
}

export function GymHome() {
  const { routines, workouts, active } = useGym()
  const start = useStartWorkout()
  const [split, setSplit] = useState<Split>('All')
  const [open, setOpen] = useState('chest-triceps')
  const [howTo, setHowTo] = useState<string>()
  const shown = LIBRARY.filter((r) => split === 'All' || r.split === split)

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
      {routines.length === 0 && <p className="card muted">No routines yet. Make your own, or save one from the library below.</p>}
      {routines.map((r) => {
        const last = routineLastDone(workouts, r.id)
        return (
          <div key={r.id} className="card inline">
            <button className="bare grow left" aria-label={`Edit ${r.name}`} onClick={() => go(`gym/routine/${r.id}`)}>
              <span className="row-title">{r.name}</span>
              <span className="muted">{count(r.items.length)}{last ? ` · last done ${relativeDay(last, Date.now())}` : ''} · edit</span>
            </button>
            <button className="primary pill" onClick={() => start(r)}>Start</button>
          </div>
        )
      })}
      <button className="secondary" onClick={() => go('gym/history')}>Past workouts · {workouts.length}</button>

      <div className="card-head">
        <h2 className="section">Routine library · {LIBRARY.length}</h2>
        <span className="muted">3 sets each, standard reps</span>
      </div>
      <div className="chips">
        {SPLITS.map((s) => <button key={s} className="chip" aria-pressed={s === split} onClick={() => setSplit(s)}>{s}</button>)}
      </div>
      <div className="library">
        {shown.map((r) =>
          r.id === open ? (
            <LibraryDetail key={r.id} routine={r} onHowTo={setHowTo} />
          ) : (
            <button key={r.id} className="card inline left" onClick={() => setOpen(r.id)}>
              <span className="grow">
                <span className="row-title">{r.name}</span>
                <span className="muted clip">{r.exerciseIds.map((id) => getExercise(id).name).join(', ')}</span>
              </span>
              <span className="tag">{r.split}</span>
              <Icon path="M9 6l6 6-6 6" size={18} />
            </button>
          ),
        )}
      </div>
      {howTo && <ExerciseSheet id={howTo} onClose={() => setHowTo(undefined)} />}
    </>
  )
}
