import { HOW_TO, type HowTo } from './howTo'

export type Muscle = 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core'
export const MUSCLES: readonly Muscle[] = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core']

export type Kit = 'Barbell' | 'Dumbbell' | 'Dumbbells' | 'Cable' | 'Machine' | 'Body weight' | 'EZ bar' | 'Plate' | 'Wheel'

export interface Exercise {
  id: string
  name: string
  muscle: Muscle
  kit: Kit
  /** What `reps` counts: repetitions, or seconds held. */
  unit: 'reps' | 'seconds'
  /** "8–10", or "45" for a timed hold. */
  suggested: string
  /** Missing when there is no free photo that clearly shows the exercise. */
  photo?: { position: string; credit: string }
  howTo: HowTo
}

export const SUGGESTED_SETS = 3

/** name | muscle | kit | suggested | photo position | photographer. A trailing "s" means seconds. */
const ROWS = `
Bench press|Chest|Barbell|8–10|40% 50%|Tima Miroshnichenko
Incline dumbbell press|Chest|Dumbbells|10–12|40% 30%|Jessie Kiermayr
Cable fly|Chest|Cable|12–15|50% 30%|Tima Miroshnichenko
Machine chest press|Chest|Machine|10–12|70% 50%|olly
Push-up|Chest|Body weight|10–15|55% 60%|viridianaor
Chest dip|Chest|Body weight|8–12|55% 35%|Foad Shariyati
Pec deck|Chest|Machine|12–15|50% 35%|marlonretratos
Dumbbell bench press|Chest|Dumbbells|8–12||
Lat pulldown|Back|Cable|10–12|50% 35%|Foad Shariyati
Seated row|Back|Cable|10–12|50% 40%|Foad Shariyati
Barbell row|Back|Barbell|8–10|50% 35%|Foad Shariyati
Pull-up|Back|Body weight|6–10|50% 40%|RDNE Stock project
Deadlift|Back|Barbell|5–8|50% 45%|Tima Miroshnichenko
Face pull|Back|Cable|12–15|50% 35%|Foad Shariyati
One-arm dumbbell row|Back|Dumbbell|10–12|48% 40%|Tima Miroshnichenko
Squat|Legs|Barbell|6–10|50% 45%|Tima Miroshnichenko
Leg press|Legs|Machine|10–12|50% 50%|jean-daniel
Romanian deadlift|Legs|Barbell|8–10|50% 55%|Tima Miroshnichenko
Leg extension|Legs|Machine|12–15|50% 45%|Pexels contributor
Leg curl|Legs|Machine|10–12|40% 50%|RDNE Stock project
Walking lunge|Legs|Dumbbells|10–12|50% 40%|andre-henrique
Calf raise|Legs|Machine|12–15|50% 60%|amar
Hip thrust|Legs|Barbell|8–12||
Goblet squat|Legs|Dumbbell|8–12||
Dumbbell Romanian deadlift|Legs|Dumbbells|8–12||
Overhead press|Shoulders|Barbell|6–10|50% 35%|Tima Miroshnichenko
Dumbbell shoulder press|Shoulders|Dumbbells|8–12|50% 30%|Tima Miroshnichenko
Lateral raise|Shoulders|Dumbbells|12–15|45% 40%|Tima Miroshnichenko
Rear delt fly|Shoulders|Dumbbells|12–15||
Shrugs|Shoulders|Dumbbells|10–12|50% 40%|Foad Shariyati
Arnold press|Shoulders|Dumbbells|8–12|50% 35%|Foad Shariyati
Upright row|Shoulders|Cable|10–12|50% 40%|Pexels contributor
Barbell curl|Arms|Barbell|10–12|55% 40%|Tima Miroshnichenko
Hammer curl|Arms|Dumbbells|10–12|42% 40%|Tima Miroshnichenko
Triceps pushdown|Arms|Cable|10–12|55% 45%|Foad Shariyati
Skull crusher|Arms|EZ bar|8–12||
Overhead triceps extension|Arms|Dumbbell|10–12|40% 20%|Miguel González
Preacher curl|Arms|Machine|10–12|45% 50%|Marcus Chan
Close-grip bench press|Arms|Barbell|8–10|50% 50%|Miguel González
Plank|Core|Body weight|45s|50% 50%|Anastasia Shuraeva
Cable crunch|Core|Cable|12–15||
Hanging leg raise|Core|Body weight|10–15|50% 45%|brian-silva
Russian twist|Core|Plate|12–15|35% 50%|web-daytona
Dead bug|Core|Body weight|10–12|50% 55%|ben-sant
Ab wheel|Core|Wheel|8–12|50% 60%|MART PRODUCTION
Side plank|Core|Body weight|30s|55% 50%|yankrukov
`

export const exerciseId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const EXERCISES: readonly Exercise[] = ROWS.trim()
  .split('\n')
  .map((row) => {
    const [name, muscle, kit, reps, position, credit] = row.split('|')
    const id = exerciseId(name)
    const timed = reps.endsWith('s')
    return {
      id,
      name,
      muscle: muscle as Muscle,
      kit: kit as Kit,
      unit: timed ? 'seconds' : 'reps',
      suggested: timed ? reps.slice(0, -1) : reps,
      photo: position ? { position, credit } : undefined,
      howTo: HOW_TO[id],
    }
  })

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]))

export const isExerciseId = (id: unknown): id is string => typeof id === 'string' && BY_ID.has(id)

export function getExercise(id: string): Exercise {
  const exercise = BY_ID.get(id)
  if (!exercise) throw new Error(`Unknown exercise: ${id}`)
  return exercise
}

/** The top of the suggested range, e.g. 10 for "8–10". */
export const suggestedReps = (exercise: Exercise) => Number(exercise.suggested.split('–').pop())

export function suggestedLabel(exercise: Exercise): string {
  return `${SUGGESTED_SETS} × ${exercise.suggested}${exercise.unit === 'seconds' ? ' s' : ''}`
}
