import type { Dish, FoodEntry, Meal, Portion, Unit } from './types'
import type { Macros } from './types'

export const BOWL_GRAMS = 250
export const MAX_GRAMS = 5000
export const MAX_QTY = 100

export interface Serving {
  key: string
  label: string
  unit: Unit | 'g'
  grams: number
}

const tidy = (n: number) => Math.round(n * 10) / 10

/** The choices offered for a dish: half, one, a bowl for katori dishes, or any weight. */
export function servings(dish: Pick<Dish, 'unit' | 'grams'>): Serving[] {
  const { unit, grams } = dish
  return [
    { key: 'half', label: `½ ${unit}`, unit, grams: tidy(grams / 2) },
    { key: 'one', label: `1 ${unit}`, unit, grams },
    ...(unit === 'katori' ? [{ key: 'bowl', label: '1 bowl', unit: 'bowl' as const, grams: BOWL_GRAMS }] : []),
    { key: 'grams', label: 'Grams', unit: 'g', grams: 100 },
  ]
}

export function nutrients(portion: Pick<Portion, 'per100' | 'grams' | 'qty'>): Macros {
  const factor = (portion.grams * portion.qty) / 100
  const { kcal, protein, carbs, fat } = portion.per100
  return { kcal: kcal * factor, protein: protein * factor, carbs: carbs * factor, fat: fat * factor }
}

export function totals(portions: readonly Portion[]): Macros {
  const sum = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  for (const portion of portions) {
    const n = nutrients(portion)
    sum.kcal += n.kcal
    sum.protein += n.protein
    sum.carbs += n.carbs
    sum.fat += n.fat
  }
  return { kcal: Math.round(sum.kcal), protein: Math.round(sum.protein), carbs: Math.round(sum.carbs), fat: Math.round(sum.fat) }
}

/** "2 pieces", "1 katori", "120 g". */
export function portionLabel(portion: Pick<Portion, 'unit' | 'grams' | 'qty'>): string {
  const { unit, grams, qty } = portion
  if (unit === 'g') return `${tidy(grams * qty)} g`
  const plural = qty > 1 && ['piece', 'slice', 'cup', 'bowl', 'plate', 'serving', 'handful'].includes(unit)
  return `${qty} ${unit}${plural ? 's' : ''} · ${tidy(grams * qty)} g`
}

/** The built-in list, with the user's own dishes added and their edits in place of the originals. */
export function allDishes(builtIn: readonly Dish[], own: readonly Dish[]): Dish[] {
  const byId = new Map(builtIn.map((d) => [d.id, d]))
  for (const dish of own) byId.set(dish.id, dish)
  return [...byId.values()]
}

const words = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean)

/** Every word must appear; names that start with what was typed come first. */
export function searchDishes(dishes: readonly Dish[], query: string): Dish[] {
  const wanted = words(query)
  const start = wanted.join(' ')
  const rank = (d: Dish) => (words(d.name).join(' ').startsWith(start) ? 0 : 1)
  return dishes
    .filter((d) => wanted.every((w) => words(d.name).join(' ').includes(w)))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
}

/** What was logged lately, one of each dish, with the amount used last. */
export function recentPortions(log: readonly FoodEntry[], limit = 10): Portion[] {
  const seen = new Map<string, Portion>()
  for (const entry of [...log].sort((a, b) => b.loggedAt - a.loggedAt)) {
    if (!seen.has(entry.dishId)) seen.set(entry.dishId, toPortion(entry))
    if (seen.size === limit) break
  }
  return [...seen.values()]
}

export function toPortion({ dishId, name, per100, unit, grams, qty }: Portion): Portion {
  return { dishId, name, per100, unit, grams, qty }
}

export const entriesOn = (log: readonly FoodEntry[], date: string, meal?: Meal) =>
  log.filter((e) => e.date === date && (!meal || e.meal === meal)).sort((a, b) => a.loggedAt - b.loggedAt)

/** The latest earlier day with something in this meal, for "same as yesterday". */
export function previousMeal(log: readonly FoodEntry[], date: string, meal: Meal): { date: string; items: Portion[] } | undefined {
  const dates = log.filter((e) => e.meal === meal && e.date < date).map((e) => e.date)
  if (!dates.length) return undefined
  const last = dates.reduce((a, b) => (a > b ? a : b))
  return { date: last, items: entriesOn(log, last, meal).map(toPortion) }
}
