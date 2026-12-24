import { getExercise, SUGGESTED_SETS, suggestedReps } from '../exercises/catalog'
import type { Routine, RoutineExercise, SetPlan, Workout, WorkoutExercise, WorkoutSet } from './types'

export const MAX_SETS = 20
export const DEFAULT_ROUTINE_REST = 90

export const newRoutineExercise = (exerciseId: string): RoutineExercise => ({
  exerciseId,
  useSuggested: true,
  sets: SUGGESTED_SETS,
  reps: suggestedReps(getExercise(exerciseId)),
})

export function plannedSets(item: RoutineExercise): SetPlan[] {
  if (item.perSet?.length) return item.perSet
  const sets = item.useSuggested ? SUGGESTED_SETS : item.sets
  const reps = item.useSuggested ? suggestedReps(getExercise(item.exerciseId)) : item.reps
  return Array.from({ length: sets }, () => ({ reps, kg: 0 }))
}

/** Done sets of the most recent finished workout that included the exercise. */
export function lastSets(history: readonly Workout[], exerciseId: string): WorkoutSet[] {
  let best: { at: number; sets: WorkoutSet[] } | undefined
  for (const workout of history) {
    const sets = workout.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets.filter((s) => s.done))
    if (sets.length && (!best || workout.startedAt > best.at)) best = { at: workout.startedAt, sets }
  }
  return best?.sets ?? []
}

/** Weights come from the routine's per-set plan, else from last time. */
export function workoutExercise(item: RoutineExercise, restSec: number, history: readonly Workout[]): WorkoutExercise {
  const previous = lastSets(history, item.exerciseId)
  const sets = plannedSets(item).map((plan, i) => ({
    reps: plan.reps,
    kg: plan.kg || (previous[i] ?? previous[previous.length - 1])?.kg || 0,
    done: false,
  }))
  const varies = sets.some((s) => s.reps !== sets[0].reps || s.kg !== sets[0].kg)
  return { exerciseId: item.exerciseId, useSuggested: item.useSuggested, varyPerSet: Boolean(item.perSet) || varies, restSec, sets }
}

/** An exercise added during a workout, with the catalog's suggestions. */
export function addedExercise(exerciseId: string, history: readonly Workout[]): WorkoutExercise {
  return workoutExercise(newRoutineExercise(exerciseId), getExercise(exerciseId).howTo.restSec, history)
}

export function startWorkout(
  id: string,
  now: number,
  history: readonly Workout[],
  routine?: { id?: string; name: string; restSec?: number; items: RoutineExercise[] },
): Workout {
  return {
    id,
    name: routine?.name ?? 'Empty workout',
    routineId: routine?.id,
    startedAt: now,
    exercises: (routine?.items ?? []).map((item) =>
      workoutExercise(item, routine?.restSec ?? getExercise(item.exerciseId).howTo.restSec, history),
    ),
  }
}

const patchExercise = (workout: Workout, index: number, change: (e: WorkoutExercise) => WorkoutExercise): Workout => ({
  ...workout,
  exercises: workout.exercises.map((e, i) => (i === index ? change(e) : e)),
})

/** Ticks or unticks a set. Ticking starts the rest timer. */
export function toggleSet(workout: Workout, index: number, setIndex: number, now: number): Workout {
  const exercise = workout.exercises[index]
  const done = !exercise.sets[setIndex].done
  const next = patchExercise(workout, index, (e) => ({
    ...e,
    sets: e.sets.map((s, i) => (i === setIndex ? { ...s, done } : s)),
  }))
  return done ? { ...next, restEndsAt: now + exercise.restSec * 1000 } : next
}

/** The single ✓ button: ticks the next set, or unticks the last one when all are done. */
export function tickNextSet(workout: Workout, index: number, now: number): Workout {
  const sets = workout.exercises[index].sets
  const next = sets.findIndex((s) => !s.done)
  return toggleSet(workout, index, next === -1 ? sets.length - 1 : next, now)
}

/** Editing reps or weight in the one-row view changes the sets not yet done. */
export function setForRemaining(workout: Workout, index: number, change: Partial<SetPlan>): Workout {
  return patchExercise(workout, index, (e) => ({ ...e, sets: e.sets.map((s) => (s.done ? s : { ...s, ...change })) }))
}

export function setOne(workout: Workout, index: number, setIndex: number, change: Partial<SetPlan>): Workout {
  return patchExercise(workout, index, (e) => ({ ...e, sets: e.sets.map((s, i) => (i === setIndex ? { ...s, ...change } : s)) }))
}

/** Sets already done are never removed. */
export function setSetCount(workout: Workout, index: number, count: number): Workout {
  return patchExercise(workout, index, (e) => {
    const done = e.sets.reduce((max, s, i) => (s.done ? i + 1 : max), 0)
    const length = Math.min(MAX_SETS, Math.max(1, done, Math.round(count)))
    const last = e.sets[e.sets.length - 1]
    return { ...e, sets: Array.from({ length }, (_, i) => e.sets[i] ?? { ...last, done: false }) }
  })
}

export const setVaryPerSet = (workout: Workout, index: number, varyPerSet: boolean) =>
  patchExercise(workout, index, (e) => ({ ...e, varyPerSet }))

export const addExercises = (workout: Workout, ids: string[], history: readonly Workout[]): Workout => ({
  ...workout,
  exercises: [...workout.exercises, ...ids.map((id) => addedExercise(id, history))],
})

export const removeExercise = (workout: Workout, index: number): Workout => ({
  ...workout,
  exercises: workout.exercises.filter((_, i) => i !== index),
})

export function setCounts(workout: Workout): { done: number; total: number } {
  const sets = workout.exercises.flatMap((e) => e.sets)
  return { done: sets.filter((s) => s.done).length, total: sets.length }
}

/** What goes into history: only the sets that were ticked. */
export function finishWorkout(workout: Workout, name: string, now: number): Workout {
  return {
    id: workout.id,
    name,
    routineId: workout.routineId,
    startedAt: workout.startedAt,
    finishedAt: now,
    exercises: workout.exercises
      .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
      .filter((e) => e.sets.length > 0),
  }
}

export function routineFromWorkout(workout: Workout, id: string, name: string, now: number): Routine {
  return {
    id,
    name,
    restSec: DEFAULT_ROUTINE_REST,
    createdAt: now,
    items: workout.exercises.map((e) => ({
      exerciseId: e.exerciseId,
      useSuggested: false,
      sets: e.sets.length,
      reps: e.sets[0].reps,
      perSet: e.varyPerSet ? e.sets.map(({ reps, kg }) => ({ reps, kg })) : undefined,
    })),
  }
}

export function suggestWorkoutName(workout: Workout): string {
  const muscles = [...new Set(workout.exercises.map((e) => getExercise(e.exerciseId).muscle))]
  return muscles.length ? `${muscles.slice(0, 2).join(' & ')} day` : 'My workout'
}

export function routineLastDone(history: readonly Workout[], routineId: string): number | undefined {
  const times = history.filter((w) => w.routineId === routineId).map((w) => w.startedAt)
  return times.length ? Math.max(...times) : undefined
}

export interface ExerciseSession {
  workoutId: string
  at: number
  sets: WorkoutSet[]
}

/** Newest first. */
export function exerciseHistory(history: readonly Workout[], exerciseId: string): ExerciseSession[] {
  return history
    .map((w) => ({
      workoutId: w.id,
      at: w.startedAt,
      sets: w.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets.filter((s) => s.done)),
    }))
    .filter((s) => s.sets.length > 0)
    .sort((a, b) => b.at - a.at)
}

export function bestSet(sessions: readonly ExerciseSession[]): WorkoutSet | undefined {
  return sessions.flatMap((s) => s.sets).sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0]
}
