import { useEffect, useRef, useState } from 'react'
import { getExercise, suggestedLabel } from '../../core/exercises/catalog'
import { formatClock, formatSet, formatSets } from '../../core/gym/format'
import type { Workout } from '../../core/gym/types'
import {
  addExercises, finishWorkout, lastSets, MAX_SETS, removeExercise, routineFromWorkout, setCounts,
  setForRemaining, setOne, setSetCount, setVaryPerSet, suggestWorkoutName, tickNextSet, toggleSet,
} from '../../core/gym/workout'
import { beep, newId, unlockSound } from '../../platform/web/device'
import { ExThumb } from '../components/ExThumb'
import { NumberInput } from '../components/NumberInput'
import { PageHeader } from '../components/PageHeader'
import { Switch } from '../components/Switch'
import { go } from '../routes'
import { ExercisePicker } from './ExercisePicker'
import { ExerciseSheet } from './ExerciseSheet'
import { useGym } from './GymProvider'

function useNow(): number {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [])
  return now
}

function RestTimer({ workout, now }: { workout: Workout; now: number }) {
  const { updateActive } = useGym()
  const endsAt = workout.restEndsAt
  const left = endsAt ? endsAt - now : 0
  const resting = left > 0
  const wasResting = useRef(resting)

  useEffect(() => {
    // No beep for a rest that ran out while the phone was locked.
    if (wasResting.current && !resting && endsAt && Date.now() - endsAt < 2000) beep()
    wasResting.current = resting
  }, [resting, endsAt])

  return (
    <div className="rest" role="timer">
      <div className="grow">
        <div className="rest-label">{resting ? 'Rest' : endsAt ? 'Rest over' : 'Rest, starts when you tick a set'}</div>
        <div className="rest-time">{formatClock(left)}</div>
      </div>
      <button disabled={!resting} onClick={() => updateActive((w) => ({ ...w, restEndsAt: (w.restEndsAt ?? Date.now()) + 15_000 }))}>+15s</button>
      <button disabled={!resting} onClick={() => updateActive((w) => ({ ...w, restEndsAt: undefined }))}>Skip</button>
    </div>
  )
}

function ExerciseCard({ workout, index, onHowTo }: { workout: Workout; index: number; onHowTo(id: string): void }) {
  const { workouts, updateActive } = useGym()
  const item = workout.exercises[index]
  const exercise = getExercise(item.exerciseId)
  const previous = lastSets(workouts, item.exerciseId)
  const done = item.sets.filter((s) => s.done).length
  const all = done === item.sets.length
  const next = item.sets.find((s) => !s.done) ?? item.sets[item.sets.length - 1]
  const amount = exercise.unit === 'seconds' ? 'Seconds' : 'Reps'
  const plan = item.useSuggested ? `Suggested ${suggestedLabel(exercise)}` : 'Your own'
  const last = previous.length ? ` · last ${formatSets(exercise, previous)}` : ''

  const tick = (change: (w: Workout) => Workout) => {
    unlockSound()
    updateActive(change)
  }

  return (
    <section className="card">
      <div className="row">
        <button className="bare row grow left" aria-label={`How to do ${exercise.name}`} onClick={() => onHowTo(exercise.id)}>
          <ExThumb id={exercise.id} size={44} />
          <span className="grow">
            <span className="row-title accent">{exercise.name}</span>
            <span className="muted">{plan}{last}</span>
          </span>
        </button>
        <Switch label="Vary per set" checked={item.varyPerSet} onChange={(on) => updateActive((w) => setVaryPerSet(w, index, on))} />
      </div>

      {!item.varyPerSet ? (
        <>
          <div className="log">
            <NumberInput label="Sets" value={item.sets.length} min={1} max={MAX_SETS} onChange={(n) => updateActive((w) => setSetCount(w, index, n))} />
            ×
            <NumberInput label={amount} value={next.reps} onChange={(reps) => updateActive((w) => setForRemaining(w, index, { reps }))} />
            ×
            <NumberInput label="Kilograms" value={next.kg} decimal onChange={(kg) => updateActive((w) => setForRemaining(w, index, { kg }))} />
            <span className="muted">kg</span>
            <button className={all ? 'log-tick all' : 'log-tick primary'} aria-label={all ? 'All sets done. Tap to undo the last one' : `Log set ${done + 1}`}
              onClick={() => tick((w) => tickNextSet(w, index, Date.now()))}>✓</button>
          </div>
          <div className="dots">
            {item.sets.map((s, i) => <span key={i} className={s.done ? 'dot on' : 'dot'} />)}
            <span className="muted">{all ? `All ${done} sets done` : `${done} of ${item.sets.length} sets done · tick ✓ after each set`}</span>
          </div>
        </>
      ) : (
        <>
          <div className="set-grid set-head"><span>Set</span><span>Last time</span><span>Kg</span><span>{amount}</span><span>Done</span></div>
          {item.sets.map((s, i) => (
            <div key={i} className={s.done ? 'set-grid set-done' : 'set-grid'}>
              <b>{i + 1}</b>
              <span className="muted">{previous[i] ? formatSet(exercise, previous[i]) : '–'}</span>
              <NumberInput label={`Kilograms, set ${i + 1}`} value={s.kg} decimal onChange={(kg) => updateActive((w) => setOne(w, index, i, { kg }))} />
              <NumberInput label={`${amount}, set ${i + 1}`} value={s.reps} onChange={(reps) => updateActive((w) => setOne(w, index, i, { reps }))} />
              <button className={s.done ? 'set-tick primary' : 'set-tick'} aria-pressed={s.done} aria-label={`Set ${i + 1} done`}
                onClick={() => tick((w) => toggleSet(w, index, i, Date.now()))}>{s.done ? '✓' : ''}</button>
            </div>
          ))}
          <div className="two">
            <button className="secondary" disabled={item.sets.length <= 1 || item.sets[item.sets.length - 1].done} onClick={() => updateActive((w) => setSetCount(w, index, item.sets.length - 1))}>Remove set</button>
            <button className="secondary" disabled={item.sets.length >= MAX_SETS} onClick={() => updateActive((w) => setSetCount(w, index, item.sets.length + 1))}>Add set</button>
          </div>
        </>
      )}
      <button className="link muted end" onClick={() => {
        if (done && !window.confirm(`Remove ${exercise.name} and its ${done} ticked sets?`)) return
        updateActive((w) => removeExercise(w, index))
      }}>Remove exercise</button>
    </section>
  )
}

function Finish({ workout, onBack, onSaved }: { workout: Workout; onBack(): void; onSaved(saved: Saved): void }) {
  const { saveWorkout, saveRoutine, setActive } = useGym()
  const suggested = workout.routineId || workout.name !== 'Empty workout' ? workout.name : suggestWorkoutName(workout)
  const [name, setName] = useState('')
  const [asRoutine, setAsRoutine] = useState(!workout.routineId && workout.name === 'Empty workout')
  const [now] = useState(Date.now)
  const { done } = setCounts(workout)
  const finished = finishWorkout(workout, name.trim() || suggested, now)
  const chips = [...new Set([suggested, suggestWorkoutName(workout), 'Push day', 'Pull day'])]

  const save = () => {
    const routine = asRoutine && !workout.routineId ? routineFromWorkout(workout, newId(), finished.name, now) : undefined
    if (routine) saveRoutine(routine)
    saveWorkout({ ...finished, routineId: routine?.id ?? finished.routineId })
    onSaved({ name: finished.name, asRoutine: Boolean(routine) })
    setActive(undefined)
  }

  return (
    <>
      <PageHeader title="Finish workout" onBack={onBack} />
      <section className="card">
        <label className="field">
          Name this workout
          <input className="text" value={name} maxLength={60} placeholder={suggested} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="chips">
          {chips.map((c) => <button key={c} className="chip" onClick={() => setName(c)}>{c}</button>)}
        </div>
      </section>
      <section className="card stats">
        <div><b>{finished.exercises.length}</b><span>exercises</span></div>
        <div><b>{done}</b><span>sets done</span></div>
        <div><b>{Math.max(1, Math.round((now - workout.startedAt) / 60_000))}</b><span>minutes</span></div>
      </section>
      <div className="card list">
        {workout.exercises.map((e) => (
          <div key={e.exerciseId} className="row">
            <ExThumb id={e.exerciseId} size={36} />
            <span className="grow row-title">{getExercise(e.exerciseId).name}</span>
            <span className="muted">{e.sets.filter((s) => s.done).length} of {e.sets.length} sets</span>
          </div>
        ))}
      </div>
      {!workout.routineId && workout.exercises.length > 0 && (
        <label className="card inline">
          <input type="checkbox" className="big-check" checked={asRoutine} onChange={(e) => setAsRoutine(e.target.checked)} />
          <span className="grow">
            <span className="row-title">Save as a routine</span>
            <span className="muted">Keeps these exercises so you can start them again in one tap</span>
          </span>
        </label>
      )}
      {done === 0 && <p className="card">Tick at least one set to save this workout.</p>}
      <button className="primary big" disabled={done === 0} onClick={save}>
        {asRoutine && !workout.routineId ? 'Save workout and routine' : 'Save workout'}
      </button>
      <button className="link muted" onClick={() => {
        if (!window.confirm('Discard this workout? Nothing will be saved.')) return
        setActive(undefined)
        go('gym')
      }}>Discard workout</button>
    </>
  )
}

interface Saved {
  name: string
  asRoutine: boolean
}

export function WorkoutScreen() {
  const { active, updateActive, workouts } = useGym()
  const now = useNow()
  const [finishing, setFinishing] = useState(false)
  const [saved, setSaved] = useState<Saved>()
  const [picking, setPicking] = useState(false)
  const [howTo, setHowTo] = useState<string>()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [finishing, saved])

  if (saved) {
    return (
      <>
        <section className="card center saved">
          <span className="saved-mark">✓</span>
          <h1 className="h1-small">{saved.name} saved</h1>
          <p className="muted">{saved.asRoutine ? 'Logged in your history and added to My routines.' : 'Logged in your history.'}</p>
        </section>
        <button className="secondary" onClick={() => go('gym')}>See all routines</button>
        <button className="link" onClick={() => go('today')}>Back to Today</button>
      </>
    )
  }
  if (!active) {
    return (
      <>
        <PageHeader title="No workout in progress" onBack={() => go('gym')} />
      </>
    )
  }
  if (finishing) return <Finish workout={active} onBack={() => setFinishing(false)} onSaved={setSaved} />

  const { done, total } = setCounts(active)
  return (
    <>
      <PageHeader title={active.name} subtitle={`Workout · ${formatClock(now - active.startedAt)} · ${done} of ${total} sets`} onBack={() => go('gym')}>
        <button className="primary pill" onClick={() => setFinishing(true)}>Finish</button>
      </PageHeader>
      <RestTimer workout={active} now={now} />
      {active.exercises.length === 0 && (
        <p className="card muted center">Add what you're doing today. You can save it as a routine when you finish.</p>
      )}
      {active.exercises.map((e, i) => <ExerciseCard key={e.exerciseId} workout={active} index={i} onHowTo={setHowTo} />)}
      <button className="dashed" onClick={() => setPicking(true)}>+ Add exercise</button>
      {active.exercises.length > 0 && (
        <p className="muted center">Weights start from last time. A first-time exercise starts at 0 kg.</p>
      )}
      {picking && (
        <ExercisePicker exclude={active.exercises.map((e) => e.exerciseId)} onClose={() => setPicking(false)}
          onAdd={(ids) => { updateActive((w) => addExercises(w, ids, workouts)); setPicking(false) }} />
      )}
      {howTo && <ExerciseSheet id={howTo} onClose={() => setHowTo(undefined)} />}
    </>
  )
}
