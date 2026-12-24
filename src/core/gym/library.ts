import { exerciseId } from '../exercises/catalog'

export interface LibraryRoutine {
  id: string
  name: string
  split: string
  exerciseIds: string[]
}

export const SPLITS = ['All', 'Two-muscle', 'Push/Pull/Legs', 'Upper/Lower', 'Full body'] as const
export type Split = (typeof SPLITS)[number]

const ROWS: readonly [string, Exclude<Split, 'All'>, string][] = [
  ['Chest & Triceps', 'Two-muscle', 'Bench press, Incline dumbbell press, Cable fly, Triceps pushdown, Overhead triceps extension'],
  ['Back & Biceps', 'Two-muscle', 'Lat pulldown, Seated row, Barbell curl, Hammer curl'],
  ['Shoulders & Traps', 'Two-muscle', 'Overhead press, Lateral raise, Rear delt fly, Shrugs'],
  ['Chest & Shoulders', 'Two-muscle', 'Bench press, Incline dumbbell press, Overhead press, Lateral raise'],
  ['Chest & Back', 'Two-muscle', 'Bench press, Pull-up, Incline dumbbell press, Barbell row'],
  ['Chest & Biceps', 'Two-muscle', 'Bench press, Cable fly, Barbell curl, Hammer curl'],
  ['Back & Triceps', 'Two-muscle', 'Pull-up, Barbell row, Close-grip bench press, Triceps pushdown'],
  ['Arms', 'Two-muscle', 'Barbell curl, Skull crusher, Hammer curl, Triceps pushdown'],
  ['Legs & Calves', 'Two-muscle', 'Squat, Romanian deadlift, Leg press, Calf raise'],
  ['Shoulders & Abs', 'Two-muscle', 'Overhead press, Lateral raise, Cable crunch, Plank'],
  ['Push', 'Push/Pull/Legs', 'Bench press, Overhead press, Incline dumbbell press, Triceps pushdown'],
  ['Pull', 'Push/Pull/Legs', 'Deadlift, Pull-up, Barbell row, Face pull, Barbell curl'],
  ['Legs', 'Push/Pull/Legs', 'Squat, Leg press, Leg curl, Calf raise'],
  ['Upper (strength)', 'Upper/Lower', 'Bench press, Barbell row, Overhead press, Pull-up'],
  ['Lower (strength)', 'Upper/Lower', 'Squat, Romanian deadlift, Walking lunge, Calf raise'],
  ['Upper (volume)', 'Upper/Lower', 'Incline dumbbell press, Lat pulldown, Lateral raise, Barbell curl, Triceps pushdown'],
  ['Lower (volume)', 'Upper/Lower', 'Leg press, Leg extension, Leg curl, Hip thrust'],
  ['Full body A', 'Full body', 'Squat, Bench press, Barbell row, Plank'],
  ['Full body B', 'Full body', 'Deadlift, Overhead press, Pull-up, Walking lunge'],
  ['Dumbbell-only full body', 'Full body', 'Goblet squat, Dumbbell bench press, One-arm dumbbell row, Dumbbell Romanian deadlift'],
]

export const LIBRARY: readonly LibraryRoutine[] = ROWS.map(([name, split, list]) => ({
  id: exerciseId(name),
  name,
  split,
  exerciseIds: list.split(', ').map(exerciseId),
}))
