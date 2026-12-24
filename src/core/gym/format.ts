import { dayLabel } from '../dates/dayLabel'
import type { Exercise } from '../exercises/catalog'
import type { WorkoutSet } from './types'

export const formatKg = (kg: number) => String(Math.round(kg * 100) / 100)

/** "60 kg × 10", "12 reps" for body weight, "45 s" for a hold. */
export function formatSet(exercise: Exercise, set: { reps: number; kg: number }): string {
  const amount = exercise.unit === 'seconds' ? `${set.reps} s` : `${set.reps}`
  if (set.kg > 0) return `${formatKg(set.kg)} kg × ${amount}`
  return exercise.unit === 'seconds' ? amount : `${amount} reps`
}

/** "62.5 kg · 10, 10, 9", or each set when the weight changed. */
export function formatSets(exercise: Exercise, sets: WorkoutSet[]): string {
  if (sets.every((s) => s.kg === sets[0].kg)) {
    const reps = sets.map((s) => s.reps).join(', ') + (exercise.unit === 'seconds' ? ' s' : '')
    return sets[0].kg > 0 ? `${formatKg(sets[0].kg)} kg · ${reps}` : reps
  }
  return sets.map((s) => formatSet(exercise, s)).join(', ')
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

/** "today", "yesterday", or "24 Dec". */
export function relativeDay(at: number, now: number): string {
  const day = (t: number) => new Date(t).setHours(0, 0, 0, 0)
  const days = Math.round((day(now) - day(at)) / 86_400_000)
  if (days === 0) return 'today'
  if (days === 1) return 'yesterday'
  return dayLabel(new Date(at)).split(', ')[1]
}
