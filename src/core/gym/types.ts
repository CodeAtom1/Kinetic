export interface SetPlan {
  reps: number
  kg: number
}

export interface RoutineExercise {
  exerciseId: string
  /** When true the catalog's suggested sets and reps are used and `sets`/`reps` are ignored. */
  useSuggested: boolean
  sets: number
  reps: number
  /** Only used when the sets differ from each other. */
  perSet?: SetPlan[]
}

export interface Routine {
  id: string
  name: string
  restSec: number
  items: RoutineExercise[]
  createdAt: number
}

export interface WorkoutSet {
  reps: number
  kg: number
  done: boolean
}

export interface WorkoutExercise {
  exerciseId: string
  useSuggested: boolean
  varyPerSet: boolean
  restSec: number
  sets: WorkoutSet[]
}

export interface Workout {
  id: string
  name: string
  routineId?: string
  startedAt: number
  finishedAt?: number
  /** Time the current rest ends. A timestamp, so it stays right while the phone is locked. */
  restEndsAt?: number
  exercises: WorkoutExercise[]
}
