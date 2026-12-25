import type { KeyValueStore } from '../storage/KeyValueStore'
import { DEFAULT_THEME_ID, isThemeId, type ThemeId } from '../themes/themes'

export type BackgroundMode = 'none' | 'photo' | 'own'

export interface Settings {
  themeId: ThemeId
  background: BackgroundMode
}

export const DEFAULT_SETTINGS: Settings = { themeId: DEFAULT_THEME_ID, background: 'photo' }

const SETTINGS_KEY = 'settings'

/** Saved data may be old or damaged, so every field is checked. */
export function parseSettings(raw: unknown): Settings {
  const data = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
  return {
    themeId: isThemeId(data.themeId) ? data.themeId : DEFAULT_SETTINGS.themeId,
    background:
      data.background === 'none' || data.background === 'photo' || data.background === 'own'
        ? data.background
        : DEFAULT_SETTINGS.background,
  }
}

export async function loadSettings(store: KeyValueStore): Promise<Settings> {
  return parseSettings(await store.get(SETTINGS_KEY))
}

export async function saveSettings(store: KeyValueStore, settings: Settings): Promise<void> {
  await store.set(SETTINGS_KEY, settings)
}
