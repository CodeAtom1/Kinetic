import { parseProfile, parseTargets, type Profile } from '../body/profile'
import { isWeightEntry, parseWeights, type WeightEntry } from '../body/weights'
import { isExerciseId } from '../exercises/catalog'
import type { Dish, FoodEntry, SavedMeal } from '../food/types'
import { isDish, isFoodEntry, isSavedMeal } from '../food/validate'
import type { Routine, RoutineExercise, Workout, WorkoutExercise } from '../gym/types'
import { MAX_SETS } from '../gym/workout'
import { parseSettings, type Settings } from '../settings/settings'
import { isPractice, isSession, type Practice, type YogaSession } from '../yoga/session'

/**
 * 2 added the body profile, weights and own background picture.
 * 3 is the first with the preset routines among the others.
 * 4 added the food diary, own dishes and saved meals.
 * 5 is the first with the preset meals among the saved ones.
 * 6 added yoga sessions and past practices. Older files still open.
 */
export const BACKUP_VERSION = 6

export interface BackupMedia {
  id: string
  exerciseId: string
  kind: 'photo' | 'video'
  mime: string
  base64: string
}

export interface Backup {
  app: 'kinetic'
  /** The version of the file that was read, or BACKUP_VERSION for a new one. */
  version: number
  exportedAt: number
  settings: Settings
  routines: Routine[]
  workouts: Workout[]
  media: BackupMedia[]
  profile: Profile
  weights: WeightEntry[]
  background?: { mime: string; base64: string }
  foodLog: FoodEntry[]
  dishes: Dish[]
  savedMeals: SavedMeal[]
  yogaSessions: YogaSession[]
  yogaLog: Practice[]
}

export const MEDIA_TYPES = {
  photo: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/gif'],
  video: ['video/mp4', 'video/quicktime', 'video/webm'],
} as const

export function createBackup(data: Omit<Backup, 'app' | 'version' | 'exportedAt'>, now: number): Backup {
  return { app: 'kinetic', version: BACKUP_VERSION, exportedAt: now, ...data }
}

class BackupError extends Error {}

type Obj = Record<string, unknown>

function check(ok: boolean, what: string): asserts ok {
  if (!ok) throw new BackupError(`This backup file is damaged (${what}).`)
}
const obj = (v: unknown, what: string): Obj => {
  check(typeof v === 'object' && v !== null && !Array.isArray(v), what)
  return v as Obj
}
const list = (v: unknown, what: string): unknown[] => {
  check(Array.isArray(v), what)
  return v as unknown[]
}
const text = (v: unknown, what: string): string => {
  check(typeof v === 'string' && v.length > 0, what)
  return v as string
}
const num = (v: unknown, what: string): number => {
  check(typeof v === 'number' && Number.isFinite(v) && v >= 0, what)
  return v as number
}
const bool = (v: unknown, what: string): boolean => {
  check(typeof v === 'boolean', what)
  return v as boolean
}
const exercise = (v: unknown): string => {
  check(isExerciseId(v), 'unknown exercise')
  return v as string
}
const sets = (v: unknown): unknown[] => {
  const all = list(v, 'sets')
  check(all.length >= 1 && all.length <= MAX_SETS, 'sets')
  return all
}
const plan = (v: unknown) => {
  const s = obj(v, 'set')
  return { reps: num(s.reps, 'reps'), kg: num(s.kg, 'weight') }
}

function routine(v: unknown): Routine {
  const r = obj(v, 'routine')
  return {
    id: text(r.id, 'routine id'),
    name: text(r.name, 'routine name'),
    restSec: num(r.restSec, 'rest'),
    createdAt: num(r.createdAt, 'date'),
    items: list(r.items, 'routine exercises').map((raw): RoutineExercise => {
      const i = obj(raw, 'routine exercise')
      const count = num(i.sets, 'sets')
      check(count >= 1 && count <= MAX_SETS, 'sets')
      return {
        exerciseId: exercise(i.exerciseId),
        useSuggested: bool(i.useSuggested, 'routine exercise'),
        sets: count,
        reps: num(i.reps, 'reps'),
        perSet: i.perSet === undefined ? undefined : sets(i.perSet).map(plan),
      }
    }),
  }
}

function workout(v: unknown): Workout {
  const w = obj(v, 'workout')
  return {
    id: text(w.id, 'workout id'),
    name: text(w.name, 'workout name'),
    routineId: w.routineId === undefined ? undefined : text(w.routineId, 'routine id'),
    startedAt: num(w.startedAt, 'date'),
    finishedAt: num(w.finishedAt, 'date'),
    exercises: list(w.exercises, 'workout exercises').map((raw): WorkoutExercise => {
      const e = obj(raw, 'workout exercise')
      return {
        exerciseId: exercise(e.exerciseId),
        useSuggested: bool(e.useSuggested, 'workout exercise'),
        varyPerSet: bool(e.varyPerSet, 'workout exercise'),
        restSec: num(e.restSec, 'rest'),
        sets: sets(e.sets).map((s) => ({ ...plan(s), done: bool(obj(s, 'set').done, 'set') })),
      }
    }),
  }
}

function media(v: unknown): BackupMedia {
  const m = obj(v, 'picture')
  const kind = m.kind
  check(kind === 'photo' || kind === 'video', 'picture type')
  const mime = text(m.mime, 'picture type')
  check((MEDIA_TYPES[kind as 'photo' | 'video'] as readonly string[]).includes(mime), 'picture type')
  const base64 = base64Text(m.base64)
  return { id: text(m.id, 'picture id'), exerciseId: exercise(m.exerciseId), kind: kind as 'photo' | 'video', mime, base64 }
}

function base64Text(v: unknown): string {
  const value = text(v, 'picture data')
  check(/^[A-Za-z0-9+/]+={0,2}$/.test(value), 'picture data')
  return value
}

function background(v: unknown): Backup['background'] {
  if (v === undefined) return undefined
  const b = obj(v, 'background')
  const mime = text(b.mime, 'picture type')
  check((MEDIA_TYPES.photo as readonly string[]).includes(mime), 'picture type')
  return { mime, base64: base64Text(b.base64) }
}

function profile(v: unknown): Profile {
  const raw = obj(v, 'body details')
  check(raw.own === undefined || parseTargets(raw.own) !== undefined, 'your own target')
  return parseProfile(raw)
}

function weights(v: unknown): WeightEntry[] {
  const all = list(v, 'weights')
  check(all.every(isWeightEntry), 'weights')
  return parseWeights(all)
}

function every<T>(v: unknown, is: (item: unknown) => item is T, what: string): T[] {
  const all = list(v, what)
  check(all.every(is), what)
  return all as T[]
}

/** Checks the whole file before anything is replaced. Throws with a message fit to show. */
export function parseBackup(json: string): Backup {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new BackupError('This is not a Kinetic backup file.')
  }
  const data = (typeof raw === 'object' && raw !== null ? raw : {}) as Obj
  if (data.app !== 'kinetic') throw new BackupError('This is not a Kinetic backup file.')
  const version = data.version
  if (typeof version !== 'number' || ![1, 2, 3, 4, 5, BACKUP_VERSION].includes(version)) throw new BackupError('This backup was made by a newer version of the app. Update first.')
  return {
    app: 'kinetic',
    version,
    exportedAt: num(data.exportedAt, 'date'),
    settings: parseSettings(data.settings),
    routines: list(data.routines, 'routines').map(routine),
    workouts: list(data.workouts, 'workouts').map(workout),
    media: list(data.media, 'pictures').map(media),
    ...(version === 1
      ? { profile: parseProfile(undefined), weights: [] }
      : { profile: profile(data.profile), weights: weights(data.weights), background: background(data.background) }),
    ...(version < 4
      ? { foodLog: [], dishes: [], savedMeals: [] }
      : {
          foodLog: every(data.foodLog, isFoodEntry, 'food diary'),
          dishes: every(data.dishes, isDish, 'your dishes'),
          savedMeals: every(data.savedMeals, isSavedMeal, 'saved meals'),
        }),
    ...(version < 6
      ? { yogaSessions: [], yogaLog: [] }
      : { yogaSessions: every(data.yogaSessions, isSession, 'yoga sessions'), yogaLog: every(data.yogaLog, isPractice, 'past yoga') }),
  }
}
