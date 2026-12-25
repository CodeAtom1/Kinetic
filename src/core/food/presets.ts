import type { KineticStore } from '../storage/KineticStore'
import { BUILT_IN_DISHES } from './dishes'
import { dishId, type Portion, type SavedMeal } from './types'

/**
 * The owner's own recipes, from their notebook, as saved meals for one person. Amounts in grams.
 * Written amounts are kept (the middle of a range). Missing ones are typical amounts.
 */
type Line = [name: string, grams: number]

const QUINOA: Line = ['Quinoa (dry)', 85]
const BOWL_VEG: Line[] = [['Cucumber', 50], ['Tomato', 50], ['Capsicum', 50], ['Green peas (boiled)', 50], ['Lemon juice', 5], ['Olive oil', 5], ['Black pepper powder', 1]]

const MEALS_PLAN: [id: string, name: string, lines: Line[]][] = [
  ['paneer-quinoa', 'Paneer quinoa bowl', [QUINOA, ['Paneer (raw)', 150], ...BOWL_VEG]],
  ['chickpea-quinoa', 'Quinoa bowl: chickpea and carrot', [QUINOA, ['Boiled chickpeas', 120], ['Carrot', 50], ...BOWL_VEG]],
  ['yogurt-quinoa', 'Quinoa bowl: yogurt and pomegranate', [
    QUINOA, ['Curd (dahi)', 150], ['Pomegranate', 60], ['Almonds', 10], ['Capsicum', 50], ['Mint leaves', 5],
  ]],
  ['rajma-quinoa', 'Quinoa bowl: rajma and sweet corn', [QUINOA, ['Boiled rajma', 80], ['Boiled corn', 50], ['Paneer (raw)', 150], ['Chilli flakes', 1]]],
  ['oats-porridge', 'Oats porridge', [
    ['Rolled oats (dry)', 45], ['Milk (toned)', 175], ['Banana', 100], ['Almonds', 7], ['Cashews', 6], ['Raisins', 7],
    ['Chia seeds', 12], ['Cinnamon powder', 1], ['Whey protein (powder)', 30],
  ]],
  ['mexican-bean', 'Mexican bean bowl', [
    ['Boiled rajma', 130], ['Steamed rice', 150], ['Boiled corn', 50], ['Tomato', 60], ['Cucumber', 50], ['Capsicum', 50],
    ['Lemon juice', 5], ['Coriander leaves', 5], ['Cumin powder', 2], ['Dried oregano', 1], ['Black pepper powder', 1],
  ]],
  ['chickpea-yogurt', 'Chickpea yogurt bowl', [
    ['Boiled chickpeas', 160], ['Curd (dahi)', 175], ['Pomegranate', 85], ['Banana', 25], ['Raisins', 7], ['Pumpkin seeds', 9],
    ['Almonds', 7], ['Cucumber', 100], ['Tomato', 50], ['Coriander leaves', 5], ['Mint leaves', 5], ['Cumin powder', 1],
    ['Lemon juice', 5], ['Honey', 7],
  ]],
]

const DISHES = new Map(BUILT_IN_DISHES.map((d) => [d.id, d]))

function portion([name, grams]: Line): Portion {
  const dish = DISHES.get(dishId(name))
  if (!dish) throw new Error(`Unknown dish: ${name}`)
  return { dishId: dish.id, name: dish.name, per100: dish.per100, unit: 'g', grams, qty: 1 }
}

export const PRESET_MEALS: readonly SavedMeal[] = MEALS_PLAN.map(([id, name, lines]) => ({ id: `preset-${id}`, name, items: lines.map(portion) }))

export const MEALS_SEEDED_KEY = 'mealsSeeded'

/** Adds the preset meals once. After that they are the user's to delete. */
export async function seedMeals(store: KineticStore): Promise<void> {
  if (await store.get(MEALS_SEEDED_KEY)) return
  const have = await store.listSavedMeals()
  const ids = new Set(have.map((m) => m.id))
  await store.saveSavedMeals([...have, ...PRESET_MEALS.filter((m) => !ids.has(m.id))])
  await store.set(MEALS_SEEDED_KEY, true)
}
