import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { KineticStore } from '../../core/storage/KineticStore'
import { seedSessions, startPractice, type Practice, type YogaSession } from '../../core/yoga/session'
import { newId } from '../../platform/web/device'

interface YogaData {
  sessions: YogaSession[]
  log: Practice[]
  active?: Practice
}

interface YogaContextValue extends YogaData {
  storageError: boolean
  saveSession(session: YogaSession): void
  deleteSession(id: string): void
  start(session: YogaSession): void
  update(change: (practice: Practice) => Practice): void
  finish(): void
  discard(): void
  deletePractice(id: string): void
}

const YogaContext = createContext<YogaContextValue | null>(null)

const byCreated = (sessions: YogaSession[]) => [...sessions].sort((a, b) => a.createdAt - b.createdAt)

export function YogaProvider({ store, children }: { store: KineticStore; children: ReactNode }) {
  const [data, setData] = useState<YogaData | null>(null)
  const [storageError, setStorageError] = useState(false)
  const latest = useRef<YogaData>({ sessions: [], log: [] })

  useEffect(() => {
    const load = async () => {
      await seedSessions(store)
      return Promise.all([store.listSessions(), store.listPractices(), store.getActivePractice()])
    }
    load().then(
      ([sessions, log, active]) => {
        latest.current = { sessions, log, active }
        setData(latest.current)
      },
      () => {
        setStorageError(true)
        setData(latest.current)
      },
    )
  }, [store])

  if (!data) return null

  const apply = (change: Partial<YogaData>, ...writes: Promise<void>[]) => {
    latest.current = { ...latest.current, ...change }
    setData(latest.current)
    Promise.all(writes).then(
      () => setStorageError(false),
      () => setStorageError(true),
    )
  }
  const setActive = (active: Practice | undefined) => apply({ active }, store.setActivePractice(active))

  const value: YogaContextValue = {
    ...data,
    storageError,
    saveSession: (session) =>
      apply({ sessions: byCreated([...latest.current.sessions.filter((s) => s.id !== session.id), session]) }, store.saveSession(session)),
    deleteSession: (id) => apply({ sessions: latest.current.sessions.filter((s) => s.id !== id) }, store.deleteSession(id)),
    start: (session) => setActive(startPractice(session, newId(), Date.now())),
    update: (change) => {
      if (latest.current.active) setActive(change(latest.current.active))
    },
    finish: () => {
      const { active, log } = latest.current
      if (!active) return
      const done = { ...active, finishedAt: Date.now() }
      apply({ active: undefined, log: [done, ...log] }, store.savePractice(done), store.setActivePractice(undefined))
    },
    discard: () => setActive(undefined),
    deletePractice: (id) => apply({ log: latest.current.log.filter((p) => p.id !== id) }, store.deletePractice(id)),
  }

  return <YogaContext.Provider value={value}>{children}</YogaContext.Provider>
}

export function useYoga(): YogaContextValue {
  const value = useContext(YogaContext)
  if (!value) throw new Error('useYoga needs a YogaProvider')
  return value
}
