export type TabId = 'today' | 'gym' | 'yoga' | 'food' | 'me'

/** Icon paths are the ones used in the mockups. */
export const TABS: readonly { id: TabId; label: string; icon: string }[] = [
  { id: 'today', label: 'Today', icon: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' },
  { id: 'gym', label: 'Gym', icon: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12' },
  { id: 'yoga', label: 'Yoga', icon: 'M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM12 7v6M5 10l7 3 7-3M8 21l4-8 4 8' },
  { id: 'food', label: 'Food', icon: 'M8 3v18M5 3v5a3 3 0 0 0 6 0V3M17 21V3c-2 1-3 4-3 8h3' },
  { id: 'me', label: 'Me', icon: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6' },
]

export function tabFromHash(hash: string): TabId {
  const id = hash.replace(/^#\/?/, '')
  return TABS.find((tab) => tab.id === id)?.id ?? 'today'
}
