import { existsSync } from 'node:fs'
import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'
import { createBackup, parseBackup } from '../src/core/backup/backup'
import { EXERCISES, getExercise, searchExercises, suggestedReps } from '../src/core/exercises/catalog'
import { formatClock, formatSets } from '../src/core/gym/format'
import { PRESET_ROUTINES, seedRoutines } from '../src/core/gym/presets'
import {
  finishWorkout, lastSets, newRoutineExercise, routineFromWorkout, setForRemaining, setSetCount, startWorkout,
  tickNextSet, toggleSet,
} from '../src/core/gym/workout'
import { DEFAULT_PROFILE } from '../src/core/body/profile'
import { DEFAULT_SETTINGS } from '../src/core/settings/settings'
import { buildBackupFile, restoreBackup } from '../src/platform/web/backupFile'
import { createIndexedDbStore } from '../src/platform/web/indexedDbStore'

const routine = { id: 'r1', name: 'Chest', restSec: 90, items: [newRoutineExercise('bench-press')] }

describe('catalog', () => {
  it('has at least 100 exercises, each with a unique id, how-to text and its picture files', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(100)
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length)
    for (const e of EXERCISES) {
      expect(e.howTo, e.name).toBeDefined()
      const files = e.picture.kind === 'photo' ? [`${e.id}.jpg`] : [`drawings/${e.id}-1.jpg`, `drawings/${e.id}-2.jpg`]
      for (const file of files) expect(existsSync(`public/exercises/${file}`), file).toBe(true)
    }
  })

  it('keeps every id from milestone 2, so saved data still opens', () => {
    expect(getExercise('barbell-row').name).toBe('Bent-over barbell row')
  })

  it('finds exercises by words in any order', () => {
    const names = (query: string) => searchExercises(EXERCISES, query).map((e) => e.name)
    expect(names('bent over row')).toContain('Bent-over barbell row')
    expect(names('pullover dumbbell')).toContain('Dumbbell pullover')
    expect(searchExercises(EXERCISES, '', 'Core').every((e) => e.muscle === 'Core')).toBe(true)
    expect(names('zzz')).toEqual([])
  })

  it('has the six preset routines, using only known exercises and none twice', () => {
    expect(PRESET_ROUTINES.map((r) => r.name)).toEqual([
      'Chest & Triceps', 'Back & Biceps', 'Back & Biceps v2', 'Shoulders & Biceps', 'Abs & Legs', 'Abs & Legs v2',
    ])
    for (const r of PRESET_ROUTINES) {
      const ids = r.items.map((i) => i.exerciseId)
      for (const id of ids) expect(() => getExercise(id), `${r.name}: ${id}`).not.toThrow()
      expect(new Set(ids).size, r.name).toBe(ids.length)
    }
  })

  it('suggests the top of the range', () => {
    expect(suggestedReps(getExercise('bench-press'))).toBe(10)
    expect(suggestedReps(getExercise('plank'))).toBe(45)
  })
})

describe('logging a workout', () => {
  it('ticks sets one at a time, starts the rest timer and keeps done sets', () => {
    let w = startWorkout('w1', 1000, [], routine)
    w = setForRemaining(w, 0, { kg: 60 })
    w = tickNextSet(w, 0, 2000)
    expect(w.restEndsAt).toBe(92_000)
    w = setForRemaining(w, 0, { kg: 62.5 })
    w = tickNextSet(w, 0, 3000)
    expect(w.exercises[0].sets.map((s) => [s.kg, s.done])).toEqual([[60, true], [62.5, true], [62.5, false]])
    expect(setSetCount(w, 0, 1).exercises[0].sets).toHaveLength(2)

    const finished = finishWorkout(w, 'Chest', 4000)
    expect(finished.exercises[0].sets).toHaveLength(2)
    expect(formatSets(getExercise('bench-press'), finished.exercises[0].sets)).toBe('60 kg × 10, 62.5 kg × 10')
  })

  it('unticks the last set when all are done', () => {
    let w = startWorkout('w1', 0, [], routine)
    for (let i = 0; i < 4; i++) w = tickNextSet(w, 0, 0)
    expect(w.exercises[0].sets.map((s) => s.done)).toEqual([true, true, false])
  })

  it('fills in the weights from last time', () => {
    let w = startWorkout('w1', 0, [], routine)
    w = toggleSet(setForRemaining(w, 0, { kg: 40 }), 0, 0, 0)
    const history = [finishWorkout(w, 'Chest', 1)]
    expect(lastSets(history, 'bench-press')).toHaveLength(1)
    expect(startWorkout('w2', 2, history, routine).exercises[0].sets.map((s) => s.kg)).toEqual([40, 40, 40])
  })

  it('saves a workout as a routine, keeping sets that differ', () => {
    let w = startWorkout('w1', 0, [], routine)
    w = tickNextSet(w, 0, 0)
    w = setForRemaining(w, 0, { reps: 8 })
    w.exercises[0].varyPerSet = true
    expect(routineFromWorkout(w, 'r2', 'Mine', 0).items[0].perSet?.map((s) => s.reps)).toEqual([10, 8, 8])
  })

  it('formats the clock', () => {
    expect(formatClock(84_000)).toBe('1:24')
    expect(formatClock(3_723_000)).toBe('1:02:03')
  })
})

describe('storage and backup', () => {
  it('adds the presets once, so a deleted one stays deleted', async () => {
    const store = createIndexedDbStore('seed-db')
    await store.saveRoutine({ ...routine, createdAt: 100 })
    await seedRoutines(store)
    expect(await store.listRoutines()).toHaveLength(7)
    await store.deleteRoutine('preset-abs-legs')
    await seedRoutines(store)
    expect(await store.listRoutines()).toHaveLength(6)

    const restored = createIndexedDbStore('seed-restored-db')
    await restoreBackup(restored, await (await buildBackupFile(store)).text())
    await seedRoutines(restored)
    expect(await restored.listRoutines()).toHaveLength(6)
  })

  it('adds the presets after restoring a backup made before they existed', async () => {
    const store = createIndexedDbStore('seed-old-db')
    await restoreBackup(store, JSON.stringify({ app: 'kinetic', version: 1, exportedAt: 1, settings: {}, routines: [], workouts: [], media: [] }))
    await seedRoutines(store)
    expect(await store.listRoutines()).toHaveLength(6)
  })

  it('keeps settings saved by milestone 1 when the database is upgraded', async () => {
    const old = new Dexie('upgrade-db')
    old.version(1).stores({ keyValue: 'key' })
    await old.table('keyValue').put({ key: 'settings', value: { themeId: 'ocean', background: 'none' } })
    old.close()
    const store = createIndexedDbStore('upgrade-db')
    expect(await store.get('settings')).toEqual({ themeId: 'ocean', background: 'none' })
    expect(await store.listRoutines()).toEqual([])
  })

  it('exports everything and restores it into an empty app', async () => {
    const from = createIndexedDbStore('from-db')
    await from.saveRoutine({ ...routine, createdAt: 1 })
    await from.saveWorkout(finishWorkout(tickNextSet(startWorkout('w1', 1, [], routine), 0, 2), 'Chest', 3))
    await from.saveMedia({ id: 'm1', exerciseId: 'bench-press', kind: 'photo', mime: 'image/jpeg', data: new Uint8Array([1, 2, 250]).buffer })
    const file = await buildBackupFile(from)

    const to = createIndexedDbStore('to-db')
    await restoreBackup(to, await file.text())
    expect(await to.listRoutines()).toEqual(await from.listRoutines())
    expect(await to.listWorkouts()).toEqual(await from.listWorkouts())
    expect(new Uint8Array((await to.listMedia())[0].data)).toEqual(new Uint8Array([1, 2, 250]))
  })

  it('rejects a bad file without touching saved data', async () => {
    const store = createIndexedDbStore('safe-db')
    await store.saveRoutine({ ...routine, createdAt: 1 })
    const empty = createBackup({ settings: DEFAULT_SETTINGS, routines: [], workouts: [], media: [], profile: DEFAULT_PROFILE, weights: [], foodLog: [], dishes: [], savedMeals: [], yogaSessions: [], yogaLog: [] }, 1)
    const bad = [
      'hello',
      '{"app":"other"}',
      JSON.stringify({ ...empty, version: 7 }),
      JSON.stringify({ ...empty, routines: [{ id: 'x' }] }),
      JSON.stringify({ ...empty, media: [{ id: 'm', exerciseId: 'bench-press', kind: 'photo', mime: 'image/svg+xml', base64: 'AAAA' }] }),
    ]
    for (const json of bad) {
      expect(() => parseBackup(json)).toThrow()
      await expect(restoreBackup(store, json)).rejects.toThrow()
    }
    expect(await store.listRoutines()).toHaveLength(1)
  })
})
