import Dexie, { type Table } from 'dexie'
import type { KeyValueStore } from '../../core/storage/KeyValueStore'

interface Row {
  key: string
  value: unknown
}

class KineticDb extends Dexie {
  keyValue!: Table<Row, string>

  constructor(name: string) {
    super(name)
    // Later milestones add tables with version(2), version(3)… Never edit a released version.
    this.version(1).stores({ keyValue: 'key' })
  }
}

export function createIndexedDbStore(name = 'kinetic'): KeyValueStore {
  const db = new KineticDb(name)
  return {
    async get(key) {
      return (await db.keyValue.get(key))?.value
    },
    async set(key, value) {
      await db.keyValue.put({ key, value })
    },
  }
}

/** Asks the browser not to clear saved data when space runs low. */
export function requestPersistentStorage(): void {
  void navigator.storage?.persist?.().catch(() => {})
}
