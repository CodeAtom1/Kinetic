import type { Profile } from '../body/profile'
import type { Dish, FoodEntry, SavedMeal } from '../food/types'
import type { WeightEntry } from '../body/weights'
import type { Routine, Workout } from '../gym/types'
import type { Practice, YogaSession } from '../yoga/session'
import type { KeyValueStore } from './KeyValueStore'

/** The user's own photo or clip of an exercise. One of each per exercise. */
export interface MediaItem {
  id: string
  exerciseId: string
  kind: 'photo' | 'video'
  mime: string
  data: ArrayBuffer
}

/** The user's own background picture. */
export interface Picture {
  mime: string
  data: ArrayBuffer
}

export interface Snapshot {
  settings: unknown
  routines: Routine[]
  workouts: Workout[]
  media: MediaItem[]
  profile: Profile
  weights: WeightEntry[]
  background?: Picture
  /** False for data saved before the preset routines existed, so they get added. */
  seeded: boolean
  foodLog: FoodEntry[]
  dishes: Dish[]
  savedMeals: SavedMeal[]
  /** The preset meals are already among them (or were deleted), so do not add them again. */
  mealsSeeded: boolean
  yogaSessions: YogaSession[]
  yogaLog: Practice[]
  yogaSeeded: boolean
}

/** Storage port for everything the app saves. */
export interface KineticStore extends KeyValueStore {
  listRoutines(): Promise<Routine[]>
  saveRoutine(routine: Routine): Promise<void>
  deleteRoutine(id: string): Promise<void>
  /** Finished workouts. */
  listWorkouts(): Promise<Workout[]>
  saveWorkout(workout: Workout): Promise<void>
  deleteWorkout(id: string): Promise<void>
  getActiveWorkout(): Promise<Workout | undefined>
  setActiveWorkout(workout: Workout | undefined): Promise<void>
  listMedia(exerciseId?: string): Promise<MediaItem[]>
  saveMedia(item: MediaItem): Promise<void>
  deleteMedia(id: string): Promise<void>
  getProfile(): Promise<Profile>
  saveProfile(profile: Profile): Promise<void>
  /** Oldest first. */
  listWeights(): Promise<WeightEntry[]>
  saveWeights(weights: WeightEntry[]): Promise<void>
  getBackground(): Promise<Picture | undefined>
  setBackground(picture: Picture | undefined): Promise<void>
  listFood(): Promise<FoodEntry[]>
  saveFood(entries: FoodEntry[]): Promise<void>
  deleteFood(id: string): Promise<void>
  /** The user's own dishes, including their edits of built-in ones. */
  listDishes(): Promise<Dish[]>
  saveDishes(dishes: Dish[]): Promise<void>
  listSavedMeals(): Promise<SavedMeal[]>
  saveSavedMeals(meals: SavedMeal[]): Promise<void>
  listSessions(): Promise<YogaSession[]>
  saveSession(session: YogaSession): Promise<void>
  deleteSession(id: string): Promise<void>
  /** Finished practices, newest first. */
  listPractices(): Promise<Practice[]>
  savePractice(practice: Practice): Promise<void>
  deletePractice(id: string): Promise<void>
  getActivePractice(): Promise<Practice | undefined>
  setActivePractice(practice: Practice | undefined): Promise<void>
  /** Replaces everything, all or nothing. */
  replaceAll(snapshot: Snapshot): Promise<void>
}
