import type { KineticStore } from '../storage/KineticStore'
import { getPose, isPoseId, type Pose } from './poses'

export interface SessionItem {
  poseId: string
  holdSec: number
  rounds: number
  note: string
}

/** A plan you can start again and again. */
export interface YogaSession {
  id: string
  name: string
  items: SessionItem[]
  createdAt: number
}

export interface PracticeItem extends SessionItem {
  done: boolean
}

/** A practice in progress, and once finished, a past one. */
export interface Practice {
  id: string
  name: string
  sessionId?: string
  startedAt: number
  /** Missing while in progress. */
  finishedAt?: number
  items: PracticeItem[]
}

export const MIN_HOLD = 5
export const MAX_HOLD = 1800
export const MAX_ROUNDS = 30

export const newItem = (poseId: string): SessionItem => {
  const { holdSec, rounds } = getPose(poseId)
  return { poseId, holdSec, rounds, note: '' }
}

export const startPractice = (session: YogaSession, id: string, now: number): Practice => ({
  id,
  name: session.name,
  sessionId: session.id,
  startedAt: now,
  items: session.items.map((item) => ({ ...item, done: false })),
})

export interface Step {
  round: number
  side?: 'left' | 'right'
}

/** The timed parts of one pose, in order. */
export function stepsOf(item: SessionItem, pose: Pick<Pose, 'sides'> = getPose(item.poseId)): Step[] {
  return Array.from({ length: item.rounds }, (_, i) => i + 1).flatMap((round): Step[] =>
    pose.sides ? [{ round, side: 'left' }, { round, side: 'right' }] : [{ round }],
  )
}

export function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** "1:00", "45s each side", "30s × 3", "6 rounds". */
export function holdLabel(item: SessionItem): string {
  const pose = getPose(item.poseId)
  if (pose.id === 'surya-namaskar') return `${item.rounds} ${item.rounds === 1 ? 'round' : 'rounds'}`
  const hold = item.holdSec < 60 ? `${item.holdSec}s` : clock(item.holdSec)
  return `${hold}${item.rounds > 1 ? ` × ${item.rounds}` : ''}${pose.sides ? ' each side' : ''}`
}

/** Time the holds add up to, without the pauses between them. */
export const totalSeconds = (items: readonly SessionItem[]) => items.reduce((sum, item) => sum + item.holdSec * stepsOf(item).length, 0)

type Obj = Record<string, unknown>
const obj = (v: unknown): Obj => (typeof v === 'object' && v !== null ? v : {}) as Obj
const text = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 200
const whole = (v: unknown, min: number, max: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max
const time = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0

function isItem(v: unknown): v is SessionItem {
  const i = obj(v)
  return isPoseId(i.poseId) && whole(i.holdSec, MIN_HOLD, MAX_HOLD) && whole(i.rounds, 1, MAX_ROUNDS) && typeof i.note === 'string' && i.note.length <= 500
}

export function isSession(v: unknown): v is YogaSession {
  const s = obj(v)
  return text(s.id) && text(s.name) && time(s.createdAt) && Array.isArray(s.items) && s.items.every(isItem)
}

export function isPractice(v: unknown): v is Practice {
  const p = obj(v)
  return (
    text(p.id) && text(p.name) && time(p.startedAt) && (p.finishedAt === undefined || time(p.finishedAt)) &&
    (p.sessionId === undefined || text(p.sessionId)) &&
    Array.isArray(p.items) && p.items.every((i) => isItem(i) && typeof obj(i).done === 'boolean')
  )
}

const PLAN: [id: string, name: string, items: [poseId: string, holdSec?: number, rounds?: number][]][] = [
  // The sequence drawn in the mockup.
  ['morning', 'Morning yoga', [['surya-namaskar'], ['tadasana'], ['vrikshasana'], ['trikonasana'], ['bhujangasana'], ['paschimottanasana'], ['shavasana']]],
  ['after-gym', 'Stretch after gym', [
    ['cat-cow'], ['adho-mukha-svanasana'], ['eka-pada-rajakapotasana'], ['uttanasana'], ['baddha-konasana'], ['supta-matsyendrasana'], ['balasana'],
  ]],
  ['wind-down', 'Wind down', [['cat-cow'], ['balasana'], ['supta-matsyendrasana'], ['viparita-karani'], ['anulom-vilom'], ['shavasana']]],
]

export const PRESET_SESSIONS: readonly YogaSession[] = PLAN.map(([id, name, items], order) => ({
  id: `preset-${id}`,
  name,
  items: items.map(([poseId]) => newItem(poseId)),
  createdAt: order + 1,
}))

export const YOGA_SEEDED_KEY = 'yogaSeeded'

/** Adds the starter sessions once. After that they are the user's to change or delete. */
export async function seedSessions(store: KineticStore): Promise<void> {
  if (await store.get(YOGA_SEEDED_KEY)) return
  const have = new Set((await store.listSessions()).map((s) => s.id))
  for (const session of PRESET_SESSIONS) if (!have.has(session.id)) await store.saveSession(session)
  await store.set(YOGA_SEEDED_KEY, true)
}
