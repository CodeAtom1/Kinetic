import { daysBetween, isDayKey } from '../dates/dayKey'
import { LIMITS } from './profile'

/** One weigh-in a day. */
export interface WeightEntry {
  date: string
  kg: number
}

export function isWeightEntry(value: unknown): value is WeightEntry {
  const entry = value as Partial<WeightEntry> | null
  return (
    typeof entry === 'object' && entry !== null && isDayKey(entry.date) && typeof entry.kg === 'number' &&
    entry.kg >= LIMITS.weightKg[0] && entry.kg <= LIMITS.weightKg[1]
  )
}

const byDate = (a: WeightEntry, b: WeightEntry) => a.date.localeCompare(b.date)

/** Oldest first, one entry a day; anything damaged is left out. */
export function parseWeights(raw: unknown): WeightEntry[] {
  if (!Array.isArray(raw)) return []
  const days = new Map(raw.filter(isWeightEntry).map((e) => [e.date, { date: e.date, kg: e.kg }]))
  return [...days.values()].sort(byDate)
}

export function setWeight(entries: readonly WeightEntry[], date: string, kg: number): WeightEntry[] {
  return [...entries.filter((e) => e.date !== date), { date, kg }].sort(byDate)
}

export function removeWeight(entries: readonly WeightEntry[], date: string): WeightEntry[] {
  return entries.filter((e) => e.date !== date)
}

export const latestWeight = (entries: readonly WeightEntry[]): WeightEntry | undefined => entries[entries.length - 1]

/**
 * Change up to the latest weigh-in, measured from the last one at least a week before it,
 * or else from the oldest one there is.
 */
export function weightChange(entries: readonly WeightEntry[]): { kg: number; since: string; days: number } | undefined {
  const latest = latestWeight(entries)
  if (!latest || entries.length < 2) return undefined
  const from = [...entries].reverse().find((e) => daysBetween(e.date, latest.date) >= 7) ?? entries[0]
  return { kg: Math.round((latest.kg - from.kg) * 10) / 10, since: from.date, days: daysBetween(from.date, latest.date) }
}
