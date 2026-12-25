import { ACTIVITIES, type Profile, type Targets } from './profile'

export type BmiBand = 'under' | 'healthy' | 'over' | 'obese'

export const bmi = (weightKg: number, heightCm: number) => Math.round((weightKg / (heightCm / 100) ** 2) * 10) / 10

export function bmiBand(value: number): BmiBand {
  return value < 18.5 ? 'under' : value < 25 ? 'healthy' : value < 30 ? 'over' : 'obese'
}

/** Below these, a diet needs medical supervision. */
export const MIN_KCAL = { female: 1200, male: 1500 }
const KCAL_PER_KG = 7700

export type Estimate =
  | { status: 'missing'; missing: string[] }
  | { status: 'under18' }
  | { status: 'ok'; targets: Targets; note?: string }

const round = (value: number, step: number) => Math.round(value / step) * step

/** Mifflin–St Jeor energy use, then the goal. A general guide, not medical advice. */
export function estimate(profile: Profile, weightKg: number | undefined): Estimate {
  const { heightCm, age, sex, goal, pace } = profile
  if (heightCm === undefined || weightKg === undefined || age === undefined || sex === undefined) {
    const missing = [
      heightCm === undefined && 'height',
      weightKg === undefined && 'weight',
      age === undefined && 'age',
      sex === undefined && 'sex',
    ].filter((m): m is string => Boolean(m))
    return { status: 'missing', missing }
  }
  if (age < 18) return { status: 'under18' }

  const resting = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161)
  const daily = resting * ACTIVITIES.find((a) => a.id === profile.activity)!.factor
  const change = (pace * KCAL_PER_KG) / 7
  let kcal = daily
  let note: string | undefined
  if (goal === 'gain') kcal = daily + change
  if (goal === 'lose') {
    if (bmi(weightKg, heightCm) < 18.5) {
      note = 'Your BMI is under the healthy range, so this keeps your weight rather than lowering it.'
    } else {
      kcal = daily - change
      const floor = Math.min(MIN_KCAL[sex], daily)
      if (kcal < floor) {
        kcal = floor
        note = 'Held at a safe minimum, so you would lose more slowly than the pace you picked.'
      }
    }
  }

  kcal = round(kcal, 10)
  const protein = round(Math.min(1.8 * weightKg, (0.35 * kcal) / 4), 5)
  const fat = round((0.28 * kcal) / 9, 5)
  const carbs = round((kcal - 4 * protein - 9 * fat) / 4, 5)
  return { status: 'ok', targets: { kcal, protein, carbs, fat }, note }
}

/** What the rest of the app should aim for, if anything is known. */
export function dailyTargets(profile: Profile, weightKg: number | undefined): Targets | undefined {
  if (profile.own) return profile.own
  const result = estimate(profile, weightKg)
  return result.status === 'ok' ? result.targets : undefined
}
