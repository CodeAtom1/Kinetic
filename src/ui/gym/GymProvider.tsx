import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { seedRoutines } from '../../core/gym/presets'
import type { Routine, Workout } from '../../core/gym/types'
import type { KineticStore } from '../../core/storage/KineticStore'

interface GymData {
  routines: Routine[]
  /** Finished workouts, newest first. */
  workouts: Workout[]
  active?: Workout
}

interface GymContextValue extends GymData {
  store: KineticStore
  storageError: boolean
  saveRoutine(routine: Routine): void
  deleteRoutine(id: string): void
  setActive(workout: Workout | undefined): void
  /** Changes the workout in progress, working from its latest state. */
  updateActive(change: (workout: Workout) => Workout): void
  saveWorkout(workout: Workout): void
  deleteWorkout(id: string): void
}

const GymContext = createContext<GymContextValue | null>(null)

const byId = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item]

export function GymProvider({ store, children }: { store: KineticStore; children: ReactNode }) {
  const [data, setData] = useState<GymData | null>(null)
  const [storageError, setStorageError] = useState(false)
  const latest = useRef<GymData>({ routines: [], workouts: [] })

  useEffect(() => {
    const load = async () => {
      await seedRoutines(store)
      const [routines, workouts, active] = await Promise.all([
        store.listRoutines(),
        store.listWorkouts(),
        store.getActiveWorkout(),
      ])
      return { routines, workouts, active }
    }
    load().then(
      (loaded) => {
        latest.current = loaded
        setData(loaded)
      },
      () => {
        setStorageError(true)
        setData(latest.current)
      },
    )
  }, [store])

  if (!data) return null

  const apply = (change: Partial<GymData>, write: Promise<void>) => {
    latest.current = { ...latest.current, ...change }
    setData(latest.current)
    write.then(
      () => setStorageError(false),
      () => setStorageError(true),
    )
  }
  const setActive = (active: Workout | undefined) => apply({ active }, store.setActiveWorkout(active))

  const value: GymContextValue = {
    ...data,
    store,
    storageError,
    setActive,
    updateActive: (change) => {
      if (latest.current.active) setActive(change(latest.current.active))
    },
    saveRoutine: (routine) => apply({ routines: byId(latest.current.routines, routine) }, store.saveRoutine(routine)),
    deleteRoutine: (id) => apply({ routines: latest.current.routines.filter((r) => r.id !== id) }, store.deleteRoutine(id)),
    saveWorkout: (workout) =>
      apply(
        { workouts: byId(latest.current.workouts, workout).sort((a, b) => b.startedAt - a.startedAt) },
        store.saveWorkout(workout),
      ),
    deleteWorkout: (id) => apply({ workouts: latest.current.workouts.filter((w) => w.id !== id) }, store.deleteWorkout(id)),
  }

  return <GymContext.Provider value={value}>{children}</GymContext.Provider>
}

export function useGym(): GymContextValue {
  const value = useContext(GymContext)
  if (!value) throw new Error('useGym needs a GymProvider')
  return value
}
