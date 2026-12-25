import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { BUILT_IN_DISHES } from '../../core/food/dishes'
import { allDishes } from '../../core/food/food'
import { seedMeals } from '../../core/food/presets'
import type { Dish, FoodEntry, Meal, Portion, SavedMeal } from '../../core/food/types'
import type { KineticStore } from '../../core/storage/KineticStore'
import { newId } from '../../platform/web/device'

interface FoodData {
  log: FoodEntry[]
  own: Dish[]
  savedMeals: SavedMeal[]
}

interface FoodContextValue extends FoodData {
  dishes: Dish[]
  storageError: boolean
  add(date: string, meal: Meal, portions: Portion[]): void
  change(entry: FoodEntry): void
  remove(id: string): void
  saveDish(dish: Dish): void
  deleteDish(id: string): void
  saveMeal(name: string, items: Portion[]): void
  deleteMeal(id: string): void
}

const FoodContext = createContext<FoodContextValue | null>(null)

export function FoodProvider({ store, children }: { store: KineticStore; children: ReactNode }) {
  const [data, setData] = useState<FoodData | null>(null)
  const [storageError, setStorageError] = useState(false)
  const latest = useRef<FoodData>({ log: [], own: [], savedMeals: [] })

  useEffect(() => {
    const load = async () => {
      await seedMeals(store)
      return Promise.all([store.listFood(), store.listDishes(), store.listSavedMeals()])
    }
    load().then(
      ([log, own, savedMeals]) => {
        latest.current = { log, own, savedMeals }
        setData(latest.current)
      },
      () => {
        setStorageError(true)
        setData(latest.current)
      },
    )
  }, [store])

  if (!data) return null

  const apply = (change: Partial<FoodData>, write: Promise<void>) => {
    latest.current = { ...latest.current, ...change }
    setData(latest.current)
    write.then(
      () => setStorageError(false),
      () => setStorageError(true),
    )
  }
  const saveOwn = (own: Dish[]) => apply({ own }, store.saveDishes(own))
  const saveMeals = (savedMeals: SavedMeal[]) => apply({ savedMeals }, store.saveSavedMeals(savedMeals))

  const value: FoodContextValue = {
    ...data,
    dishes: allDishes(BUILT_IN_DISHES, data.own),
    storageError,
    add: (date, meal, portions) => {
      const now = Date.now()
      // One millisecond apart, so a copied meal keeps its order.
      const entries = portions.map((p, i): FoodEntry => ({ ...p, id: newId(), date, meal, loggedAt: now + i }))
      apply({ log: [...latest.current.log, ...entries] }, store.saveFood(entries))
    },
    change: (entry) => apply({ log: latest.current.log.map((e) => (e.id === entry.id ? entry : e)) }, store.saveFood([entry])),
    remove: (id) => apply({ log: latest.current.log.filter((e) => e.id !== id) }, store.deleteFood(id)),
    saveDish: (dish) => saveOwn([...latest.current.own.filter((d) => d.id !== dish.id), dish]),
    deleteDish: (id) => saveOwn(latest.current.own.filter((d) => d.id !== id)),
    saveMeal: (name, items) => saveMeals([...latest.current.savedMeals, { id: newId(), name, items }]),
    deleteMeal: (id) => saveMeals(latest.current.savedMeals.filter((m) => m.id !== id)),
  }

  return <FoodContext.Provider value={value}>{children}</FoodContext.Provider>
}

export function useFood(): FoodContextValue {
  const value = useContext(FoodContext)
  if (!value) throw new Error('useFood needs a FoodProvider')
  return value
}
