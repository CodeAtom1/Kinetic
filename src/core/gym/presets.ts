import type { KineticStore } from '../storage/KineticStore'
import type { Routine } from './types'
import { DEFAULT_ROUTINE_REST, newRoutineExercise } from './workout'

/**
 * The owner's own plan, from their notebook. Where the notebook offers a choice ("skull crushers or
 * dips") both are listed: only ticked sets are saved, so the other one can simply be skipped.
 */
const BICEPS = ['dumbbell-curl', 'barbell-curl', 'hammer-curl', 'preacher-curl', 'incline-dumbbell-curl', 'concentration-curl']
const ABS = ['plank', 'flutter-kicks', 'reverse-crunch', 'cross-body-crunch', 'bicycle-crunch', 'sit-up']

const PLAN: readonly [id: string, name: string, exerciseIds: string[]][] = [
  ['chest-triceps', 'Chest & Triceps', [
    'push-up', 'bench-press', 'incline-barbell-press', 'dumbbell-pullover', 'pec-deck', 'rope-triceps-pushdown',
    'triceps-pushdown', 'skull-crusher', 'chest-dip', 'overhead-triceps-extension',
  ]],
  ['back-biceps', 'Back & Biceps', [
    'lat-pulldown', 'pull-up', 'seated-row', 'barbell-row', 'straight-arm-pulldown', 'one-arm-dumbbell-row', ...BICEPS,
  ]],
  ['back-biceps-v2', 'Back & Biceps v2', [
    'deadlift', 'pull-up', 'lat-pulldown', 't-bar-row', 'back-extension', ...BICEPS,
  ]],
  ['shoulders-biceps', 'Shoulders & Biceps', [
    'dumbbell-front-raise', 'dumbbell-shoulder-press', 'face-pull', 'lateral-raise', 'shrugs', 'barbell-upright-row', ...BICEPS,
  ]],
  ['abs-legs', 'Abs & Legs', [
    ...ABS, 'leg-extension', 'seated-leg-curl', 'squat', 'leg-press', 'walking-lunge', 'calf-raise',
  ]],
  ['abs-legs-v2', 'Abs & Legs v2', [
    ...ABS, 'leg-extension', 'leg-curl', 'hip-abduction', 'hip-adduction', 'hip-thrust', 'glute-bridge',
  ]],
]

export const PRESET_ROUTINES: readonly Routine[] = PLAN.map(([id, name, exerciseIds], order) => ({
  id: `preset-${id}`,
  name,
  restSec: DEFAULT_ROUTINE_REST,
  items: exerciseIds.map(newRoutineExercise),
  // Lists them first, in this order.
  createdAt: order + 1,
}))

export const SEEDED_KEY = 'routinesSeeded'

/** Adds the preset routines once. After that they are the user's to change or delete. */
export async function seedRoutines(store: KineticStore): Promise<void> {
  if (await store.get(SEEDED_KEY)) return
  const have = new Set((await store.listRoutines()).map((r) => r.id))
  for (const routine of PRESET_ROUTINES) if (!have.has(routine.id)) await store.saveRoutine(routine)
  await store.set(SEEDED_KEY, true)
}
