import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { createBackup, parseBackup } from '../src/core/backup/backup'
import { bmi, bmiBand, dailyTargets, estimate } from '../src/core/body/estimate'
import { DEFAULT_PROFILE, parseProfile, type Profile } from '../src/core/body/profile'
import { parseWeights, setWeight, weightChange } from '../src/core/body/weights'
import { isDayKey } from '../src/core/dates/dayKey'
import { DEFAULT_SETTINGS } from '../src/core/settings/settings'
import { buildBackupFile, restoreBackup } from '../src/platform/web/backupFile'
import { createIndexedDbStore } from '../src/platform/web/indexedDbStore'

const person: Profile = { ...DEFAULT_PROFILE, heightCm: 175, age: 34, sex: 'male', goal: 'lose', pace: 0.5 }
const kcal = (profile: Profile, kg: number) => {
  const result = estimate(profile, kg)
  return result.status === 'ok' ? result.targets.kcal : undefined
}

describe('calorie estimate', () => {
  it('follows Mifflin-St Jeor, activity and pace', () => {
    expect(estimate(person, 74.2)).toEqual({ status: 'ok', targets: { kcal: 2040, protein: 135, carbs: 230, fat: 65 }, note: undefined })
    expect(kcal({ ...person, goal: 'keep' }, 74.2)).toBe(2590)
    expect(kcal({ ...person, goal: 'gain', pace: 0.25 }, 74.2)).toBe(2860)
    expect(kcal({ ...person, goal: 'keep', sex: 'female' }, 74.2)).toBe(2330)
  })

  it('never goes under a safe minimum', () => {
    const small: Profile = { ...person, sex: 'female', heightCm: 150, age: 60, activity: 'sedentary', pace: 0.75 }
    const result = estimate(small, 55)
    expect(result).toMatchObject({ status: 'ok', targets: { kcal: 1200 } })
    expect(result.status === 'ok' && result.note).toBeTruthy()
  })

  it('does not diet someone who is underweight, or estimate for a child', () => {
    expect(kcal(person, 50)).toBe(kcal({ ...person, goal: 'keep' }, 50))
    expect(estimate({ ...person, age: 15 }, 60)).toEqual({ status: 'under18' })
  })

  it('says what is missing, and prefers your own target', () => {
    expect(estimate(DEFAULT_PROFILE, undefined)).toEqual({ status: 'missing', missing: ['height', 'weight', 'age', 'sex'] })
    const own = { kcal: 1800, protein: 120, carbs: 200, fat: 60 }
    expect(dailyTargets({ ...DEFAULT_PROFILE, own }, undefined)).toEqual(own)
  })

  it('works out BMI', () => {
    expect(bmi(74.2, 175)).toBe(24.2)
    expect([18.4, 24.9, 25, 30].map(bmiBand)).toEqual(['under', 'healthy', 'over', 'obese'])
  })

  it('drops damaged profile fields', () => {
    expect(parseProfile({ heightCm: 9, age: 'x', sex: 'other', goal: 'gain', pace: 0.75, own: { kcal: 1 } })).toEqual({ ...DEFAULT_PROFILE, goal: 'gain', pace: 0.25 })
  })
})

describe('weigh-ins', () => {
  it('keeps one a day in date order, and measures the change over a week', () => {
    let w = setWeight([], '2026-12-25', 74)
    w = setWeight(w, '2026-12-11', 76)
    w = setWeight(w, '2026-12-18', 75)
    w = setWeight(w, '2026-12-25', 74.2)
    expect(w.map((e) => e.kg)).toEqual([76, 75, 74.2])
    expect(weightChange(w)).toEqual({ kg: -0.8, since: '2026-12-18', days: 7 })
    expect(weightChange(w.slice(0, 1))).toBeUndefined()
    expect(parseWeights([{ date: '2026-02-30', kg: 70 }, { date: 'x', kg: 70 }, null])).toEqual([])
    expect(isDayKey('2026-12-31')).toBe(true)
  })
})

describe('backup of body data', () => {
  it('round-trips the profile, weights and background', async () => {
    const from = createIndexedDbStore('body-from')
    await from.saveProfile(person)
    await from.saveWeights([{ date: '2026-12-25', kg: 74.2 }])
    await from.setBackground({ mime: 'image/jpeg', data: new Uint8Array([9, 8, 7]).buffer })
    const to = createIndexedDbStore('body-to')
    await restoreBackup(to, await (await buildBackupFile(from)).text())
    expect(await to.getProfile()).toEqual(await from.getProfile())
    expect(await to.listWeights()).toEqual([{ date: '2026-12-25', kg: 74.2 }])
    expect(new Uint8Array((await to.getBackground())!.data)).toEqual(new Uint8Array([9, 8, 7]))
  })

  it('still opens a milestone 2 backup, and rejects bad body data', () => {
    const old = { app: 'kinetic', version: 1, exportedAt: 1, settings: DEFAULT_SETTINGS, routines: [], workouts: [], media: [] }
    expect(parseBackup(JSON.stringify(old))).toMatchObject({ profile: DEFAULT_PROFILE, weights: [] })
    const now = createBackup({ settings: DEFAULT_SETTINGS, routines: [], workouts: [], media: [], profile: person, weights: [], foodLog: [], dishes: [], savedMeals: [], yogaSessions: [], yogaLog: [] }, 1)
    expect(() => parseBackup(JSON.stringify({ ...now, weights: [{ date: 'soon', kg: 70 }] }))).toThrow()
    expect(() => parseBackup(JSON.stringify({ ...now, background: { mime: 'image/svg+xml', base64: 'AAAA' } }))).toThrow()
    expect(() => parseBackup(JSON.stringify({ ...now, version: 7 }))).toThrow()
  })
})
