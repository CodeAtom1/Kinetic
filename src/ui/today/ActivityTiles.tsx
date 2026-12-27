import { headline, minutesOf, onDay, sessionToRepeat } from '../../core/dashboard/summary'
import { dayKey } from '../../core/dates/dayKey'
import { getExercise } from '../../core/exercises/catalog'
import type { Workout } from '../../core/gym/types'
import { Icon } from '../components/Icon'
import { useGym } from '../gym/GymProvider'
import { go } from '../routes'
import { useYoga } from '../yoga/YogaProvider'

const DUMBBELL = 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12'
const PERSON = 'M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 7v6M5 10l7 3 7-3M8 21l4-8 4 8'

export function topSetText(workout: Workout): string | undefined {
  const top = headline(workout)
  if (!top) return undefined
  return `${getExercise(top.exerciseId).name} ${top.count} × ${top.reps}${top.kg ? ` · ${top.kg} kg` : ''}`
}

export const exerciseCount = (n: number) => `${n} ${n === 1 ? 'exercise' : 'exercises'}`
export const poseCount = (n: number) => `${n} ${n === 1 ? 'pose' : 'poses'}`

function GymTile() {
  const { active, workouts } = useGym()
  const done = onDay(workouts, dayKey(new Date()))
  const last = done[done.length - 1]
  const head = (label: string) => <span className="tile-head accent"><Icon path={DUMBBELL} size={18} />{label}</span>

  if (last && !active) {
    return (
      <button className="card activity left" onClick={() => go(`gym/history/${last.id}`)}>
        {head('Gym · done')}
        <b>{last.name}</b>
        <span className="muted">{minutesOf(last)} min · {exerciseCount(last.exercises.length)}</span>
        <span className="muted">{topSetText(last)}</span>
        {done.length > 1 && <span className="muted">+ {done.length - 1} more today</span>}
      </button>
    )
  }
  return (
    <section className="card activity">
      {head('Gym')}
      <b>{active ? active.name : 'Not yet'}</b>
      {active && <span className="muted">In progress</span>}
      <button className="secondary" onClick={() => go(active ? 'gym/workout' : 'gym')}>{active ? 'Resume' : 'Go to Gym'}</button>
    </section>
  )
}

function YogaTile() {
  const { active, log, sessions, start } = useYoga()
  const done = onDay(log, dayKey(new Date()))
  const last = done[done.length - 1]
  const next = sessionToRepeat(log, sessions)
  const head = (label: string) => <span className={last ? 'tile-head accent' : 'tile-head muted'}><Icon path={PERSON} size={18} />{label}</span>

  if (last && !active) {
    return (
      <button className="card activity left" onClick={() => go(`yoga/history/${last.id}`)}>
        {head('Yoga · done')}
        <b>{last.name}</b>
        <span className="muted">{minutesOf(last)} min · {poseCount(last.items.filter((i) => i.done).length)}</span>
        {done.length > 1 && <span className="muted">+ {done.length - 1} more today</span>}
      </button>
    )
  }
  return (
    <section className="card activity">
      {head('Yoga')}
      <b>{active ? active.name : 'Not yet'}</b>
      {active && <span className="muted">In progress</span>}
      <button className="secondary" onClick={() => {
        if (active) return go('yoga/practice')
        if (next) start(next)
        go(next ? 'yoga/practice' : 'yoga')
      }}>{active ? 'Resume' : next ? `Start ${next.name}` : 'Go to Yoga'}</button>
    </section>
  )
}

export function ActivityTiles() {
  return (
    <div className="tiles">
      <GymTile />
      <YogaTile />
    </div>
  )
}
