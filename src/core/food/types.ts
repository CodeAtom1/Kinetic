export interface Macros {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export const UNITS = ['katori', 'bowl', 'plate', 'piece', 'slice', 'cup', 'glass', 'tbsp', 'tsp', 'handful', 'serving'] as const
export type Unit = (typeof UNITS)[number]

export interface Dish {
  id: string
  name: string
  unit: Unit
  /** Weight of one unit. */
  grams: number
  per100: Macros
  /** Where the values came from: missing for the built-in list. */
  source?: 'own' | 'online'
}

export const MEALS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'snack', label: 'Snack' },
  { id: 'dinner', label: 'Dinner' },
] as const
export type Meal = (typeof MEALS)[number]['id']

/** An amount of one dish. It keeps its own values, so editing a dish never rewrites past days. */
export interface Portion {
  dishId: string
  name: string
  per100: Macros
  /** "katori", "piece"… or "g" when entered by weight. */
  unit: Unit | 'g'
  /** Weight of one serving. */
  grams: number
  /** Number of servings. */
  qty: number
}

export interface FoodEntry extends Portion {
  id: string
  date: string
  meal: Meal
  loggedAt: number
}

export interface SavedMeal {
  id: string
  name: string
  items: Portion[]
}

export const dishId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function dishFromRow(row: string): Dish {
  const [name, unit, grams, kcal, protein, carbs, fat] = row.split('|')
  return {
    id: dishId(name),
    name,
    unit: unit as Unit,
    grams: Number(grams),
    per100: { kcal: Number(kcal), protein: Number(protein), carbs: Number(carbs), fat: Number(fat) },
  }
}
