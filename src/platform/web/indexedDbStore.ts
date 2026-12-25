import Dexie, { type Table } from 'dexie'
import { parseProfile } from '../../core/body/profile'
import { parseWeights } from '../../core/body/weights'
import { SEEDED_KEY } from '../../core/gym/presets'
import { MEALS_SEEDED_KEY } from '../../core/food/presets'
import { isDish, isFoodEntry, isSavedMeal } from '../../core/food/validate'
import type { FoodEntry } from '../../core/food/types'
import type { Routine, Workout } from '../../core/gym/types'
import type { KineticStore, MediaItem, Picture } from '../../core/storage/KineticStore'

interface Row {
  key: string
  value: unknown
}

const SETTINGS_KEY = 'settings'
const ACTIVE_KEY = 'activeWorkout'
const PROFILE_KEY = 'profile'
const WEIGHTS_KEY = 'weights'
const BACKGROUND_KEY = 'background'
const DISHES_KEY = 'dishes'
const MEALS_KEY = 'savedMeals'

class KineticDb extends Dexie {
  keyValue!: Table<Row, string>
  routines!: Table<Routine, string>
  workouts!: Table<Workout, string>
  media!: Table<MediaItem, string>
  food!: Table<FoodEntry, string>

  constructor(name: string) {
    super(name)
    // Never edit a released version; add the next number instead.
    this.version(1).stores({ keyValue: 'key' })
    this.version(2).stores({ routines: 'id', workouts: 'id, startedAt', media: 'id, exerciseId' })
    this.version(3).stores({ food: 'id, date' })
  }
}

export function createIndexedDbStore(name = 'kinetic'): KineticStore {
  const db = new KineticDb(name)
  const get = async (key: string) => (await db.keyValue.get(key))?.value
  const set = async (key: string, value: unknown) => {
    await db.keyValue.put({ key, value })
  }

  const list = async <T>(key: string, is: (v: unknown) => v is T): Promise<T[]> => {
    const value = await get(key)
    return Array.isArray(value) ? value.filter(is) : []
  }

  return {
    get,
    set,
    listRoutines: async () => (await db.routines.toArray()).sort((a, b) => a.createdAt - b.createdAt),
    saveRoutine: async (routine) => void (await db.routines.put(routine)),
    deleteRoutine: (id) => db.routines.delete(id),
    listWorkouts: () => db.workouts.orderBy('startedAt').reverse().toArray(),
    saveWorkout: async (workout) => void (await db.workouts.put(workout)),
    deleteWorkout: (id) => db.workouts.delete(id),
    getActiveWorkout: async () => (await get(ACTIVE_KEY)) as Workout | undefined,
    setActiveWorkout: (workout) => (workout ? set(ACTIVE_KEY, workout) : db.keyValue.delete(ACTIVE_KEY)),
    listMedia: (exerciseId) =>
      exerciseId ? db.media.where('exerciseId').equals(exerciseId).toArray() : db.media.toArray(),
    saveMedia: async (item) => void (await db.media.put(item)),
    deleteMedia: (id) => db.media.delete(id),
    getProfile: async () => parseProfile(await get(PROFILE_KEY)),
    saveProfile: (profile) => set(PROFILE_KEY, profile),
    listWeights: async () => parseWeights(await get(WEIGHTS_KEY)),
    saveWeights: (weights) => set(WEIGHTS_KEY, weights),
    getBackground: async () => (await get(BACKGROUND_KEY)) as Picture | undefined,
    setBackground: (picture) => (picture ? set(BACKGROUND_KEY, picture) : db.keyValue.delete(BACKGROUND_KEY)),
    listFood: async () => (await db.food.toArray()).filter(isFoodEntry),
    saveFood: async (entries) => void (await db.food.bulkPut(entries)),
    deleteFood: (id) => db.food.delete(id),
    listDishes: () => list(DISHES_KEY, isDish),
    saveDishes: (dishes) => set(DISHES_KEY, dishes),
    listSavedMeals: () => list(MEALS_KEY, isSavedMeal),
    saveSavedMeals: (meals) => set(MEALS_KEY, meals),
    replaceAll: (snapshot) =>
      db.transaction('rw', [db.keyValue, db.routines, db.workouts, db.media, db.food], async () => {
        await Promise.all([db.keyValue.clear(), db.routines.clear(), db.workouts.clear(), db.media.clear(), db.food.clear()])
        await set(SETTINGS_KEY, snapshot.settings)
        await set(PROFILE_KEY, snapshot.profile)
        await set(WEIGHTS_KEY, snapshot.weights)
        if (snapshot.seeded) await set(SEEDED_KEY, true)
        if (snapshot.mealsSeeded) await set(MEALS_SEEDED_KEY, true)
        if (snapshot.background) await set(BACKGROUND_KEY, snapshot.background)
        await db.routines.bulkAdd(snapshot.routines)
        await db.workouts.bulkAdd(snapshot.workouts)
        await db.media.bulkAdd(snapshot.media)
        await db.food.bulkAdd(snapshot.foodLog)
        await set(DISHES_KEY, snapshot.dishes)
        await set(MEALS_KEY, snapshot.savedMeals)
      }),
  }
}

/** Asks the browser not to clear saved data when space runs low. */
export function requestPersistentStorage(): void {
  void navigator.storage?.persist?.().catch(() => {})
}
