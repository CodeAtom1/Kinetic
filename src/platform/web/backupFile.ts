import { createBackup, parseBackup } from '../../core/backup/backup'
import { loadSettings } from '../../core/settings/settings'
import type { KineticStore } from '../../core/storage/KineticStore'

function toBase64(data: ArrayBuffer): string {
  const bytes = new Uint8Array(data)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(binary)
}

function fromBase64(text: string): ArrayBuffer {
  const binary = atob(text)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

export async function buildBackupFile(store: KineticStore, now = Date.now()): Promise<File> {
  const [settings, routines, workouts, media, profile, weights, background, foodLog, dishes, savedMeals, yogaSessions, yogaLog] = await Promise.all([
    loadSettings(store),
    store.listRoutines(),
    store.listWorkouts(),
    store.listMedia(),
    store.getProfile(),
    store.listWeights(),
    store.getBackground(),
    store.listFood(),
    store.listDishes(),
    store.listSavedMeals(),
    store.listSessions(),
    store.listPractices(),
  ])
  const backup = createBackup(
    {
      settings,
      routines,
      workouts,
      media: media.map(({ data, ...m }) => ({ ...m, base64: toBase64(data) })),
      profile,
      weights,
      background: background && { mime: background.mime, base64: toBase64(background.data) },
      foodLog,
      dishes,
      savedMeals,
      yogaSessions,
      yogaLog,
    },
    now,
  )
  const date = new Date(now)
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
  return new File([JSON.stringify(backup)], `kinetic-backup-${day}.json`, { type: 'application/json' })
}

/** Validates the whole file first, then replaces all saved data. */
export async function restoreBackup(store: KineticStore, json: string): Promise<void> {
  const backup = parseBackup(json)
  await store.replaceAll({
    settings: backup.settings,
    routines: backup.routines,
    workouts: backup.workouts,
    media: backup.media.map(({ base64, ...m }) => ({ ...m, data: fromBase64(base64) })),
    profile: backup.profile,
    weights: backup.weights,
    seeded: backup.version >= 3,
    mealsSeeded: backup.version >= 5,
    foodLog: backup.foodLog,
    dishes: backup.dishes,
    savedMeals: backup.savedMeals,
    yogaSeeded: backup.version >= 6,
    yogaSessions: backup.yogaSessions,
    yogaLog: backup.yogaLog,
    background: backup.background && { mime: backup.background.mime, data: fromBase64(backup.background.base64) },
  })
}

/** 'blocked' means iOS wants a fresh tap before it will open the share sheet. */
export async function saveFile(file: File): Promise<'saved' | 'cancelled' | 'blocked'> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'saved'
    } catch (error) {
      const name = (error as Error).name
      if (name === 'AbortError') return 'cancelled'
      if (name === 'NotAllowedError') return 'blocked'
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  return 'saved'
}
