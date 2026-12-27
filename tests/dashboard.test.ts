import { describe, expect, it } from 'vitest'
import { addDays, headline, onDay, sessionToRepeat, topSet, weekOf } from '../src/core/dashboard/summary'
import type { Workout } from '../src/core/gym/types'
import { PRESET_SESSIONS, startPractice } from '../src/core/yoga/session'

describe('dashboard', () => {
  it('runs a week from Monday to Sunday, across months', () => {
    expect(weekOf('2026-12-27')).toEqual(weekOf('2026-12-21'))
    expect(weekOf('2027-01-01')[0]).toBe('2026-12-28')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('picks the heaviest ticked set of the first exercise done', () => {
    const sets = [{ reps: 10, kg: 60, done: true }, { reps: 8, kg: 62.5, done: true }, { reps: 8, kg: 80, done: false }]
    expect(topSet(sets)).toEqual({ count: 2, reps: 8, kg: 62.5 })
    const workout = { exercises: [{ exerciseId: 'a', sets: [{ reps: 1, kg: 1, done: false }] }, { exerciseId: 'b', sets }] } as Workout
    expect(headline(workout)?.exerciseId).toBe('b')
  })

  it('finds a day in local time', () => {
    const at = new Date(2026, 11, 25, 23, 59).getTime()
    expect(onDay([{ startedAt: at }], '2026-12-25')).toHaveLength(1)
    expect(onDay([{ startedAt: at }], '2026-12-26')).toHaveLength(0)
  })

  it('repeats the last yoga session that still exists', () => {
    const [morning, stretch] = PRESET_SESSIONS
    expect(sessionToRepeat([], PRESET_SESSIONS)).toBe(morning)
    expect(sessionToRepeat([startPractice(stretch, 'p', 5)], PRESET_SESSIONS)).toBe(stretch)
    expect(sessionToRepeat([startPractice(stretch, 'p', 5)], [morning])).toBe(morning)
  })
})
