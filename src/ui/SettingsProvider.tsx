import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from '../core/settings/settings'
import type { KeyValueStore } from '../core/storage/KeyValueStore'

interface SettingsContextValue {
  settings: Settings
  update(change: Partial<Settings>): void
  /** Set when the phone's storage could not be read or written. */
  storageError: boolean
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ store, children }: { store: KeyValueStore; children: ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    loadSettings(store).then(setSettings, () => {
      setStorageError(true)
      setSettings(DEFAULT_SETTINGS)
    })
  }, [store])

  // Wait for the saved theme, so the default one does not flash first.
  if (!settings) return null

  const update = (change: Partial<Settings>) => {
    const next = { ...settings, ...change }
    setSettings(next)
    saveSettings(store, next).then(
      () => setStorageError(false),
      () => setStorageError(true),
    )
  }

  return <SettingsContext.Provider value={{ settings, update, storageError }}>{children}</SettingsContext.Provider>
}

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useSettings needs a SettingsProvider')
  return value
}
