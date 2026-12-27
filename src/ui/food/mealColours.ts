import type { Meal } from '../../core/food/types'

export const MEAL_COLOURS: Record<Meal, string> = {
  breakfast: 'var(--accent2)',
  lunch: 'var(--accent)',
  snack: 'var(--accent3)',
  dinner: 'color-mix(in srgb, var(--accent2) 45%, var(--accent))',
}
