import { getExercise } from '../../core/exercises/catalog'
import { relativeDay } from '../../core/gym/format'
import type { Workout } from '../../core/gym/types'
import { setCounts } from '../../core/gym/workout'
import { ExThumb } from '../components/ExThumb'
import { NumberInput } from '../components/NumberInput'
import { PageHeader } from '../components/PageHeader'
import { go } from '../routes'
import { useGym } from './GymProvider'

const minutes = (w: Workout) => Math.max(1, Math.round(((w.finishedAt ?? w.startedAt) - w.startedAt) / 60_000))

export function HistoryList() {
  const { workouts } = useGym()
  return (
    <>
      <PageHeader title="Past workouts" onBack={() => go('gym')} />
      {workouts.length === 0 && <p className="card muted">Finished workouts will show here.</p>}
      {workouts.map((w) => (
        <button key={w.id} className="card inline left" onClick={() => go(`gym/history/${w.id}`)}>
          <span className="grow">
            <span className="row-title">{w.name}</span>
            <span className="muted">
              {relativeDay(w.startedAt, Date.now())} · {w.exercises.length} exercises · {setCounts(w).done} sets · {minutes(w)} min
            </span>
          </span>
          <span aria-hidden="true">›</span>
        </button>
      ))}
    </>
  )
}

/** Fix a mistake or delete a workout. Changes are saved as you type. */
export function HistoryDetail({ workoutId }: { workoutId: string }) {
  const { workouts, saveWorkout, deleteWorkout } = useGym()
  const workout = workouts.find((w) => w.id === workoutId)
  if (!workout) return <PageHeader title="Workout not found" onBack={() => go('gym/history')} />

  const remove = () => {
    if (!window.confirm(`Delete "${workout.name}"? This cannot be undone.`)) return
    deleteWorkout(workout.id)
    go('gym/history')
  }
  const change = (exerciseIndex: number, setIndex: number, patch: { reps?: number; kg?: number } | null) => {
    const exercises = workout.exercises
      .map((e, i) => i !== exerciseIndex ? e : {
        ...e,
        sets: patch ? e.sets.map((s, j) => (j === setIndex ? { ...s, ...patch } : s)) : e.sets.filter((_, j) => j !== setIndex),
      })
      .filter((e) => e.sets.length > 0)
    saveWorkout({ ...workout, exercises })
  }

  return (
    <>
      <PageHeader title={workout.name} subtitle={`${relativeDay(workout.startedAt, Date.now())} · ${minutes(workout)} min`} onBack={() => go('gym/history')} />
      <p className="muted">Changes are saved as you type.</p>
      {workout.exercises.map((e, i) => {
        const exercise = getExercise(e.exerciseId)
        const amount = exercise.unit === 'seconds' ? 'seconds' : 'reps'
        return (
          <section key={e.exerciseId} className="card">
            <div className="row">
              <ExThumb id={exercise.id} size={36} />
              <span className="row-title">{exercise.name}</span>
            </div>
            {e.sets.map((s, j) => (
              <div key={`${j}-${e.sets.length}`} className="mini">
                <span className="muted">Set {j + 1}</span>
                <NumberInput label={`Kilograms, set ${j + 1}`} value={s.kg} decimal onChange={(kg) => change(i, j, { kg })} />
                kg ×
                <NumberInput label={`${amount}, set ${j + 1}`} value={s.reps} onChange={(reps) => change(i, j, { reps })} />
                {amount}
                <button className="bare muted end" aria-label={`Delete set ${j + 1} of ${exercise.name}`} onClick={() => {
                  if (window.confirm(`Delete set ${j + 1} of ${exercise.name}?`)) change(i, j, null)
                }}>✕</button>
              </div>
            ))}
          </section>
        )
      })}
      <button className="link danger" onClick={remove}>Delete workout</button>
    </>
  )
}
