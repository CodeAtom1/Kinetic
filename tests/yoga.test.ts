import 'fake-indexeddb/auto'
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PICTURES } from '../src/core/yoga/pictures'
import { parseBackup } from '../src/core/backup/backup'
import { POSES, isPoseId } from '../src/core/yoga/poses'
import { PRESET_SESSIONS, clock, holdLabel, isPractice, isSession, newItem, seedSessions, startPractice, stepsOf, totalSeconds } from '../src/core/yoga/session'
import { buildBackupFile, restoreBackup } from '../src/platform/web/backupFile'
import { createIndexedDbStore } from '../src/platform/web/indexedDbStore'

describe('poses and sessions', () => {
  it('has unique poses and valid starter sessions', () => {
    expect(new Set(POSES.map((p) => p.id)).size).toBe(POSES.length)
    for (const s of PRESET_SESSIONS) {
      expect(isSession(s), s.name).toBe(true)
      expect(s.items.every((i) => isPoseId(i.poseId))).toBe(true)
    }
  })

  it('times every round and side, and labels holds as in the mockup', () => {
    expect(stepsOf(newItem('vrikshasana'))).toEqual([{ round: 1, side: 'left' }, { round: 1, side: 'right' }])
    expect(stepsOf(newItem('bhujangasana'))).toHaveLength(3)
    expect(holdLabel(newItem('vrikshasana'))).toBe('45s each side')
    expect(holdLabel(newItem('bhujangasana'))).toBe('30s × 3')
    expect(holdLabel(newItem('surya-namaskar'))).toBe('6 rounds')
    expect(holdLabel(newItem('shavasana'))).toBe('5:00')
    expect(totalSeconds([newItem('vrikshasana'), newItem('tadasana')])).toBe(150)
    expect(clock(59.2)).toBe('1:00')
  })

  it('rejects damaged data', () => {
    expect(isSession({ ...PRESET_SESSIONS[0], items: [{ poseId: 'nope', holdSec: 30, rounds: 1, note: '' }] })).toBe(false)
    expect(isPractice({ ...startPractice(PRESET_SESSIONS[0], 'a', 1), items: [newItem('tadasana')] })).toBe(false)
  })
})

describe('yoga storage and backup', () => {
  it('adds the starter sessions once and round-trips practices', async () => {
    const from = createIndexedDbStore('yoga-from')
    await seedSessions(from)
    expect((await from.listSessions()).map((s) => s.name)).toEqual(['Morning yoga', 'Stretch after gym', 'Wind down'])
    await from.deleteSession('preset-wind-down')
    await seedSessions(from)
    await from.savePractice({ ...startPractice(PRESET_SESSIONS[0], 'p', 1000), finishedAt: 2000 })
    const to = createIndexedDbStore('yoga-to')
    await restoreBackup(to, await (await buildBackupFile(from)).text())
    await seedSessions(to)
    expect(await to.listSessions()).toEqual(await from.listSessions())
    expect(await to.listPractices()).toEqual(await from.listPractices())
  })

  it('opens an older backup, which then gets the starter sessions', async () => {
    const old = { app: 'kinetic', version: 1, exportedAt: 1, settings: {}, routines: [], workouts: [], media: [] }
    expect(parseBackup(JSON.stringify(old))).toMatchObject({ yogaSessions: [], yogaLog: [] })
    const store = createIndexedDbStore('yoga-old')
    await restoreBackup(store, JSON.stringify(old))
    await seedSessions(store)
    expect(await store.listSessions()).toHaveLength(3)
  })
})

describe('pose pictures', () => {
  it('exist for listed poses and are credited', () => {
    for (const [id, picture] of Object.entries(PICTURES)) {
      expect(isPoseId(id), id).toBe(true)
      expect(existsSync(`public/yoga/${picture!.file}`), id).toBe(true)
      expect(picture!.creator && picture!.license && picture!.sourceUrl, id).toBeTruthy()
    }
  })
})
