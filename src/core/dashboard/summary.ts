import { dayKey } from '../dates/dayKey'
import type { Workout, WorkoutSet } from '../gym/types'
import type { Practice, YogaSession } from '../yoga/session'

export function addDays(key: string, days: number): string {
  const date = new Date(`${key}T12:00:00`)
  date.setDate(date.getDate() + days)
  return dayKey(date)
}

/** The seven days of that week, Monday first. */
export function weekOf(key: string): string[] {
  const sinceMonday = (new Date(`${key}T12:00:00`).getDay() + 6) % 7
  return Array.from({ length: 7 }, (_, i) => addDays(key, i - sinceMonday))
}

export const onDay = <T extends { startedAt: number }>(items: readonly T[], key: string): T[] =>
  items.filter((item) => dayKey(new Date(item.startedAt)) === key).sort((a, b) => a.startedAt - b.startedAt)

export const minutesOf = (item: { startedAt: number; finishedAt?: number }) =>
  Math.max(1, Math.round(((item.finishedAt ?? item.startedAt) - item.startedAt) / 60_000))

/** The heaviest ticked set of an exercise, and how many sets were ticked. */
export function topSet(sets: readonly WorkoutSet[]): { count: number; reps: number; kg: number } | undefined {
  const done = sets.filter((s) => s.done)
  if (!done.length) return undefined
  const best = done.reduce((a, b) => (b.kg > a.kg || (b.kg === a.kg && b.reps > a.reps) ? b : a))
  return { count: done.length, reps: best.reps, kg: best.kg }
}

/** The first exercise of a workout with something ticked. */
export function headline(workout: Workout) {
  for (const exercise of workout.exercises) {
    const top = topSet(exercise.sets)
    if (top) return { exerciseId: exercise.exerciseId, ...top }
  }
  return undefined
}

/** The session done most recently that still exists, or else the first one. */
export function sessionToRepeat(log: readonly Practice[], sessions: readonly YogaSession[]): YogaSession | undefined {
  const usable = sessions.filter((s) => s.items.length > 0)
  const byId = new Map(usable.map((s) => [s.id, s]))
  const latest = [...log].sort((a, b) => b.startedAt - a.startedAt).find((p) => p.sessionId && byId.has(p.sessionId))
  return latest ? byId.get(latest.sessionId!) : usable[0]
}
