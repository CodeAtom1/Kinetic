import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { dayLabel } from '../src/core/dates/dayLabel'
import { DEFAULT_SETTINGS, loadSettings, parseSettings, saveSettings } from '../src/core/settings/settings'
import { THEMES } from '../src/core/themes/themes'
import { createIndexedDbStore } from '../src/platform/web/indexedDbStore'

describe('themes', () => {
  it('has 9 themes, 7 of them dark', () => {
    expect(THEMES).toHaveLength(9)
    expect(THEMES.filter((t) => t.isDark)).toHaveLength(7)
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(9)
  })

  it('has a photo file for every theme', () => {
    const files = readdirSync('public/themes')
    for (const theme of THEMES) expect(files).toContain(`${theme.id}.jpg`)
  })
})

describe('settings', () => {
  it('falls back to defaults for missing or damaged data', () => {
    expect(parseSettings(undefined)).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings({ themeId: 'nope', background: 7 })).toEqual(DEFAULT_SETTINGS)
  })

  it('survives a reopen through IndexedDB', async () => {
    const chosen = { themeId: 'jade-rage', background: 'none' } as const
    await saveSettings(createIndexedDbStore('test-db'), chosen)
    expect(await loadSettings(createIndexedDbStore('test-db'))).toEqual(chosen)
  })
})

describe('dayLabel', () => {
  it('matches the mockup format', () => {
    expect(dayLabel(new Date(2026, 11, 24))).toBe('Thursday, 24 Dec')
  })
})

describe('src/core', () => {
  it('imports only its own files, so it can move to React Native', () => {
    const files = readdirSync('src/core', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts'))
    for (const file of files) {
      const source = readFileSync(join('src/core', file), 'utf8')
      for (const [, from] of source.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
        expect(from, `${file} imports ${from}`).toMatch(/^\.\.?\//)
      }
    }
  })
})
