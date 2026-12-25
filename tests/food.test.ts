import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { parseBackup } from '../src/core/backup/backup'
import { BUILT_IN_DISHES } from '../src/core/food/dishes'
import { allDishes, entriesOn, portionLabel, previousMeal, recentPortions, searchDishes, servings, totals } from '../src/core/food/food'
import { PRESET_MEALS, seedMeals } from '../src/core/food/presets'
import { parseSearch, searchUrl } from '../src/core/food/online'
import type { FoodEntry, Portion } from '../src/core/food/types'
import { isDish } from '../src/core/food/validate'
import { buildBackupFile, restoreBackup } from '../src/platform/web/backupFile'
import { createIndexedDbStore } from '../src/platform/web/indexedDbStore'

const roti = BUILT_IN_DISHES.find((d) => d.id === 'roti-phulka')!
const portion: Portion = { dishId: roti.id, name: roti.name, per100: roti.per100, unit: 'piece', grams: 40, qty: 2 }
const entry = (id: string, date: string, loggedAt: number): FoodEntry => ({ ...portion, id, date, meal: 'lunch', loggedAt })

describe('dish list', () => {
  it('holds valid dishes with unique ids', () => {
    expect(BUILT_IN_DISHES.length).toBeGreaterThan(200)
    for (const d of BUILT_IN_DISHES) expect(isDish(d), d.name).toBe(true)
    expect(new Set(BUILT_IN_DISHES.map((d) => d.id)).size).toBe(BUILT_IN_DISHES.length)
  })

  it('has calories that roughly agree with protein, carbs and fat', () => {
    for (const { name, per100: m } of BUILT_IN_DISHES) {
      if (m.kcal > 60) expect(Math.abs(4 * m.protein + 4 * m.carbs + 9 * m.fat - m.kcal) / m.kcal, name).toBeLessThan(0.3)
    }
  })

  it('searches by words, best match first, and lets your own version replace a built-in one', () => {
    expect(searchDishes(BUILT_IN_DISHES, 'dal').map((d) => d.name)[0]).toMatch(/^Dal/)
    expect(searchDishes(BUILT_IN_DISHES, 'paneer palak')[0].name).toBe('Palak paneer')
    const mine = { ...roti, grams: 50, source: 'own' as const }
    const all = allDishes(BUILT_IN_DISHES, [mine])
    expect(all).toHaveLength(BUILT_IN_DISHES.length)
    expect(all.find((d) => d.id === roti.id)!.grams).toBe(50)
  })
})

describe('diary', () => {
  it('adds up servings', () => {
    expect(totals([portion])).toEqual({ kcal: 211, protein: 7, carbs: 41, fat: 2 })
    expect(portionLabel(portion)).toBe('2 pieces · 80 g')
    expect(servings({ unit: 'katori', grams: 150 }).map((s) => s.grams)).toEqual([75, 150, 250, 100])
  })

  it('offers recent dishes and the same meal from an earlier day', () => {
    const log = [entry('a', '2026-12-20', 1), entry('b', '2026-12-23', 2), entry('c', '2026-12-25', 3)]
    expect(recentPortions(log)).toEqual([portion])
    expect(previousMeal(log, '2026-12-25', 'lunch')).toEqual({ date: '2026-12-23', items: [portion] })
    expect(previousMeal(log, '2026-12-25', 'dinner')).toBeUndefined()
    expect(entriesOn(log, '2026-12-23')).toHaveLength(1)
  })
})

describe('online search results', () => {
  it('sends only the search words', () => {
    const url = new URL(searchUrl('paneer & peas'))
    expect(url.hostname).toBe('search.openfoodfacts.org')
    expect(url.searchParams.get('q')).toBe('paneer & peas')
  })

  it('keeps usable vegetarian products and drops the rest', () => {
    const product = (code: string, extra: object) => ({ code, product_name: 'Khakhra', brands: ['xx:Acme', 'Other'], nutriments: { 'energy-kcal_100g': 420, proteins_100g: '12' }, ...extra })
    const found = parseSearch({
      hits: [
        product('890100', { serving_quantity: '25' }),
        product('890101', { ingredients_analysis_tags: ['en:non-vegetarian'] }),
        product('890102', { nutriments: {} }),
        product('<script>', {}),
        product('890103', { nutriments: { 'energy-kcal_100g': 99999 } }),
        null,
      ],
    })
    expect(found).toEqual([{ id: 'off-890100', name: 'Khakhra (Acme)', unit: 'serving', grams: 25, per100: { kcal: 420, protein: 12, carbs: 0, fat: 0 }, source: 'online' }])
    expect(parseSearch('nonsense')).toEqual([])
  })
})

describe('food storage and backup', () => {
  it('round-trips the diary, own dishes and saved meals', async () => {
    const from = createIndexedDbStore('food-from')
    await from.saveFood([entry('a', '2026-12-25', 1)])
    await from.saveDishes([{ ...roti, source: 'own' }])
    await from.saveSavedMeals([{ id: 'm', name: 'Usual lunch', items: [portion] }])
    const to = createIndexedDbStore('food-to')
    await restoreBackup(to, await (await buildBackupFile(from)).text())
    expect(await to.listFood()).toEqual([entry('a', '2026-12-25', 1)])
    expect(await to.listDishes()).toEqual(await from.listDishes())
    expect(await to.listSavedMeals()).toEqual(await from.listSavedMeals())
  })

  it('opens an older backup with an empty diary, and rejects a damaged one', async () => {
    const old = { app: 'kinetic', version: 1, exportedAt: 1, settings: {}, routines: [], workouts: [], media: [] }
    expect(parseBackup(JSON.stringify(old))).toMatchObject({ foodLog: [], dishes: [], savedMeals: [] })
    const store = createIndexedDbStore('food-bad')
    const good = JSON.parse(await (await buildBackupFile(store)).text())
    expect(() => parseBackup(JSON.stringify({ ...good, foodLog: [{ id: 'x' }] }))).toThrow()
  })
})

describe('preset meals', () => {
  it('have believable totals', () => {
    expect(PRESET_MEALS).toHaveLength(7)
    for (const meal of PRESET_MEALS) {
      const { kcal } = totals(meal.items)
      expect(kcal, meal.name).toBeGreaterThan(300)
      expect(kcal, meal.name).toBeLessThan(1000)
    }
  })

  it('are added once, and stay deleted', async () => {
    const store = createIndexedDbStore('meals-seed')
    await seedMeals(store)
    expect(await store.listSavedMeals()).toHaveLength(7)
    await store.saveSavedMeals([])
    await seedMeals(store)
    const copy = createIndexedDbStore('meals-copy')
    await restoreBackup(copy, await (await buildBackupFile(store)).text())
    await seedMeals(copy)
    expect(await copy.listSavedMeals()).toEqual([])
  })
})
