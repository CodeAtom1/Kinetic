export type Sex = 'male' | 'female'
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active'
export type Goal = 'lose' | 'keep' | 'gain'

export const ACTIVITIES: readonly { id: Activity; label: string; hint: string; factor: number }[] = [
  { id: 'sedentary', label: 'Sedentary', hint: 'mostly sitting', factor: 1.2 },
  { id: 'light', label: 'Light', hint: 'exercise 1–3 days a week', factor: 1.375 },
  { id: 'moderate', label: 'Moderate', hint: 'exercise 3–5 days a week', factor: 1.55 },
  { id: 'active', label: 'Active', hint: 'exercise 6–7 days a week', factor: 1.725 },
  { id: 'very-active', label: 'Very active', hint: 'hard training or physical job', factor: 1.9 },
]

/** kg a week. Faster gain mostly adds fat, so it stops at 0.5. */
export const PACES: Record<'lose' | 'gain', readonly number[]> = { lose: [0.25, 0.5, 0.75], gain: [0.25, 0.5] }
export const DEFAULT_PACE: Record<'lose' | 'gain', number> = { lose: 0.5, gain: 0.25 }

export const LIMITS = {
  heightCm: [100, 250],
  weightKg: [25, 350],
  age: [10, 100],
  kcal: [500, 10000],
  grams: [0, 1500],
} as const

export interface Targets {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export interface Profile {
  heightCm?: number
  age?: number
  sex?: Sex
  activity: Activity
  goal: Goal
  pace: number
  /** The user's own daily target, used instead of the estimate when set. */
  own?: Targets
}

export const DEFAULT_PROFILE: Profile = { activity: 'moderate', goal: 'keep', pace: DEFAULT_PACE.lose }

const within = (value: unknown, [min, max]: readonly [number, number]): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : undefined

export function parseTargets(raw: unknown): Targets | undefined {
  const data = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
  const kcal = within(data.kcal, LIMITS.kcal)
  const protein = within(data.protein, LIMITS.grams)
  const carbs = within(data.carbs, LIMITS.grams)
  const fat = within(data.fat, LIMITS.grams)
  if (kcal === undefined || protein === undefined || carbs === undefined || fat === undefined) return undefined
  return { kcal, protein, carbs, fat }
}

/** Saved data may be old or damaged, so every field is checked. */
export function parseProfile(raw: unknown): Profile {
  const data = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
  const goal: Goal = data.goal === 'lose' || data.goal === 'gain' ? data.goal : 'keep'
  const paces = PACES[goal === 'gain' ? 'gain' : 'lose']
  return {
    heightCm: within(data.heightCm, LIMITS.heightCm),
    age: within(data.age, LIMITS.age),
    sex: data.sex === 'male' || data.sex === 'female' ? data.sex : undefined,
    activity: ACTIVITIES.some((a) => a.id === data.activity) ? (data.activity as Activity) : DEFAULT_PROFILE.activity,
    goal,
    pace: paces.includes(data.pace as number) ? (data.pace as number) : DEFAULT_PACE[goal === 'gain' ? 'gain' : 'lose'],
    own: parseTargets(data.own),
  }
}
