import { isExerciseId } from '../exercises/catalog'
import type { Routine, RoutineExercise, Workout, WorkoutExercise } from '../gym/types'
import { MAX_SETS } from '../gym/workout'
import { parseSettings, type Settings } from '../settings/settings'

export const BACKUP_VERSION = 1

export interface BackupMedia {
  id: string
  exerciseId: string
  kind: 'photo' | 'video'
  mime: string
  base64: string
}

export interface Backup {
  app: 'kinetic'
  version: typeof BACKUP_VERSION
  exportedAt: number
  settings: Settings
  routines: Routine[]
  workouts: Workout[]
  media: BackupMedia[]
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
  const base64 = text(m.base64, 'picture data')
  check(/^[A-Za-z0-9+/]+={0,2}$/.test(base64), 'picture data')
  return { id: text(m.id, 'picture id'), exerciseId: exercise(m.exerciseId), kind: kind as 'photo' | 'video', mime, base64 }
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
  if (data.version !== BACKUP_VERSION) throw new BackupError('This backup was made by a newer version of the app. Update first.')
  return {
    app: 'kinetic',
    version: BACKUP_VERSION,
    exportedAt: num(data.exportedAt, 'date'),
    settings: parseSettings(data.settings),
    routines: list(data.routines, 'routines').map(routine),
    workouts: list(data.workouts, 'workouts').map(workout),
    media: list(data.media, 'pictures').map(media),
  }
}
