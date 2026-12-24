/** Storage port. The web app uses IndexedDB; a React Native app can supply its own. */
export interface KeyValueStore {
  get(key: string): Promise<unknown>
  set(key: string, value: unknown): Promise<void>
}
