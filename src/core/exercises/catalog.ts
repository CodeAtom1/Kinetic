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
  picture: Picture
  howTo: HowTo
}

/**
 * A photo from Pexels, or a pair of Everkinetic drawings (CC BY-SA 4.0).
 * `note` says how a drawing differs from the exercise.
 */
export type Picture = { kind: 'photo'; position: string; credit: string } | { kind: 'drawing'; note?: string }

export const SUGGESTED_SETS = 3

/**
 * name | muscle | kit | suggested | photo position, or "drawing" | photographer, or note | id if the name changed.
 * A trailing "s" means seconds.
 */
const ROWS = `
Bench press|Chest|Barbell|8–10|40% 50%|Tima Miroshnichenko
Incline dumbbell press|Chest|Dumbbells|10–12|40% 30%|Jessie Kiermayr
Cable fly|Chest|Cable|12–15|50% 30%|Tima Miroshnichenko
Machine chest press|Chest|Machine|10–12|70% 50%|olly
Push-up|Chest|Body weight|10–15|55% 60%|viridianaor
Chest dip|Chest|Body weight|8–12|55% 35%|Foad Shariyati
Pec deck|Chest|Machine|12–15|50% 35%|marlonretratos
Dumbbell bench press|Chest|Dumbbells|8–12|drawing|
Lat pulldown|Back|Cable|10–12|50% 35%|Foad Shariyati
Seated row|Back|Cable|10–12|50% 40%|Foad Shariyati
Bent-over barbell row|Back|Barbell|8–10|50% 35%|Foad Shariyati|barbell-row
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
Hip thrust|Legs|Barbell|8–12|drawing|Shows the bodyweight bridge. For a hip thrust, rest your upper back on a bench with a bar over your hips.
Goblet squat|Legs|Dumbbell|8–12|drawing|Shows the weight held low. For a goblet squat, hold it at your chest.
Dumbbell Romanian deadlift|Legs|Dumbbells|8–12|drawing|
Overhead press|Shoulders|Barbell|6–10|50% 35%|Tima Miroshnichenko
Dumbbell shoulder press|Shoulders|Dumbbells|8–12|50% 30%|Tima Miroshnichenko
Lateral raise|Shoulders|Dumbbells|12–15|45% 40%|Tima Miroshnichenko
Rear delt fly|Shoulders|Dumbbells|12–15|drawing|
Shrugs|Shoulders|Dumbbells|10–12|50% 40%|Foad Shariyati
Arnold press|Shoulders|Dumbbells|8–12|50% 35%|Foad Shariyati
Upright row|Shoulders|Cable|10–12|50% 40%|Pexels contributor
Barbell curl|Arms|Barbell|10–12|55% 40%|Tima Miroshnichenko
Hammer curl|Arms|Dumbbells|10–12|42% 40%|Tima Miroshnichenko
Triceps pushdown|Arms|Cable|10–12|55% 45%|Foad Shariyati
Skull crusher|Arms|EZ bar|8–12|drawing|
Overhead triceps extension|Arms|Dumbbell|10–12|40% 20%|Miguel González
Preacher curl|Arms|Machine|10–12|45% 50%|Marcus Chan
Close-grip bench press|Arms|Barbell|8–10|50% 50%|Miguel González
Plank|Core|Body weight|45s|50% 50%|Anastasia Shuraeva
Cable crunch|Core|Cable|12–15|drawing|Shows the seated version.
Hanging leg raise|Core|Body weight|10–15|50% 45%|brian-silva
Russian twist|Core|Plate|12–15|35% 50%|web-daytona
Dead bug|Core|Body weight|10–12|50% 55%|ben-sant
Ab wheel|Core|Wheel|8–12|50% 60%|MART PRODUCTION
Side plank|Core|Body weight|30s|55% 50%|yankrukov
Incline barbell press|Chest|Barbell|8–10|drawing|
Decline barbell press|Chest|Barbell|8–10|drawing|
Decline dumbbell press|Chest|Dumbbells|8–12|drawing|
Dumbbell fly|Chest|Dumbbells|10–12|drawing|
Incline dumbbell fly|Chest|Dumbbells|10–12|drawing|
Decline dumbbell fly|Chest|Dumbbells|10–12|drawing|
Cable crossover|Chest|Cable|12–15|drawing|
Dumbbell pullover|Chest|Dumbbell|10–12|drawing|
Barbell pullover|Chest|Barbell|10–12|drawing|
Smith machine bench press|Chest|Machine|8–12|drawing|
Feet-elevated push-up|Chest|Body weight|8–15|drawing|
Wide-grip bench press|Chest|Barbell|8–10|drawing|
Wide-grip pull-up|Back|Body weight|5–10|drawing|
Close-grip pull-up|Back|Body weight|5–10|drawing|
T-bar row|Back|Machine|8–12|drawing|
Reverse-grip barbell row|Back|Barbell|8–10|drawing|
Straight-arm pulldown|Back|Cable|12–15|drawing|
Underhand lat pulldown|Back|Cable|10–12|drawing|
Close-grip lat pulldown|Back|Cable|10–12|drawing|
Back extension|Back|Body weight|10–15|drawing|
Good morning|Back|Barbell|8–10|drawing|
Superman|Back|Body weight|10–15|drawing|
Inverted row|Back|Body weight|8–12|drawing|
Front squat|Legs|Barbell|6–10|drawing|
Hack squat|Legs|Machine|8–12|drawing|
Smith machine squat|Legs|Machine|8–12|drawing|
Dumbbell squat|Legs|Dumbbells|10–12|drawing|
Dumbbell lunge|Legs|Dumbbells|10–12|drawing|
Barbell lunge|Legs|Barbell|8–10|drawing|
Step-up|Legs|Dumbbells|10–12|drawing|
Seated leg curl|Legs|Machine|10–12|drawing|
Standing leg curl|Legs|Machine|10–12|drawing|
Standing barbell calf raise|Legs|Barbell|12–15|drawing|
Seated calf raise|Legs|Machine|12–15|drawing|
Glute bridge|Legs|Body weight|12–15|drawing|
Cable glute kickback|Legs|Cable|12–15|drawing|
Hip abduction|Legs|Machine|12–15|drawing|
Hip adduction|Legs|Machine|12–15|drawing|
Seated barbell press|Shoulders|Barbell|8–10|drawing|
Cable front raise|Shoulders|Cable|12–15|drawing|
Dumbbell front raise|Shoulders|Dumbbells|10–12|drawing|
Cable lateral raise|Shoulders|Cable|12–15|drawing|
Dumbbell upright row|Shoulders|Dumbbells|10–12|drawing|
Barbell upright row|Shoulders|Barbell|10–12|drawing|
Barbell shrug|Shoulders|Barbell|10–12|drawing|
Cable shrug|Shoulders|Cable|12–15|drawing|
Cable external rotation|Shoulders|Cable|12–15|drawing|
One-arm dumbbell shoulder press|Shoulders|Dumbbell|8–12|drawing|
Seated cable rear fly|Shoulders|Cable|12–15|drawing|
Dumbbell curl|Arms|Dumbbells|10–12|drawing|
Alternating dumbbell curl|Arms|Dumbbells|10–12|drawing|
Incline dumbbell curl|Arms|Dumbbells|10–12|drawing|
Concentration curl|Arms|Dumbbell|10–12|drawing|
EZ bar curl|Arms|EZ bar|10–12|drawing|
Cable curl|Arms|Cable|10–12|drawing|
Rope hammer curl|Arms|Cable|10–12|drawing|
Barbell preacher curl|Arms|Barbell|10–12|drawing|
Zottman curl|Arms|Dumbbells|10–12|drawing|
High cable curl|Arms|Cable|12–15|drawing|
Machine biceps curl|Arms|Machine|10–12|drawing|
Bench dip|Arms|Body weight|8–15|drawing|
Rope triceps pushdown|Arms|Cable|12–15|drawing|
V-bar triceps pushdown|Arms|Cable|10–12|drawing|
Reverse-grip triceps pushdown|Arms|Cable|12–15|drawing|
Triceps kickback|Arms|Dumbbell|12–15|drawing|
Close-hand push-up|Arms|Body weight|6–12|drawing|
Tate press|Arms|Dumbbells|10–12|drawing|
Lying dumbbell triceps extension|Arms|Dumbbell|10–12|drawing|
Decline triceps extension|Arms|EZ bar|8–12|drawing|
Crunch|Core|Body weight|12–20|drawing|
Decline crunch|Core|Body weight|10–15|drawing|
Bicycle crunch|Core|Body weight|12–20|drawing|
Cross-body crunch|Core|Body weight|12–15|drawing|
Reverse crunch|Core|Body weight|10–15|drawing|
Lying leg raise|Core|Body weight|10–15|drawing|
Dumbbell side bend|Core|Dumbbell|10–15|drawing|
Stability ball crunch|Core|Body weight|12–20|drawing|
Barbell rollout|Core|Barbell|6–10|drawing|
Sit-up|Core|Body weight|12–20|drawing|Shows it on a decline bench.
Flutter kicks|Back|Body weight|20–30|drawing|
`

export const exerciseId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const EXERCISES: readonly Exercise[] = ROWS.trim()
  .split('\n')
  .map((row) => {
    const [name, muscle, kit, reps, position, credit, oldId] = row.split('|')
    // Saved routines and workouts refer to ids, so an id outlives a change of name.
    const id = oldId || exerciseId(name)
    const timed = reps.endsWith('s')
    return {
      id,
      name,
      muscle: muscle as Muscle,
      kit: kit as Kit,
      unit: timed ? 'seconds' : 'reps',
      suggested: timed ? reps.slice(0, -1) : reps,
      picture: position === 'drawing' ? { kind: 'drawing', note: credit || undefined } : { kind: 'photo', position, credit },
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

const searchText = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ')

/** Every word must match somewhere in the name, muscles or equipment, in any order. */
export function searchExercises(list: readonly Exercise[], query: string, muscle: Muscle | 'All' = 'All'): Exercise[] {
  const words = searchText(query).split(' ').filter(Boolean)
  return list.filter((e) => {
    if (muscle !== 'All' && e.muscle !== muscle) return false
    const text = searchText([e.name, e.muscle, e.kit, ...(e.howTo?.muscles ?? [])].join(' '))
    return words.every((word) => text.includes(word))
  })
}
