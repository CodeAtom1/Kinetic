import { isDayKey } from '../dates/dayKey'
import { MAX_GRAMS, MAX_QTY } from './food'
import { MEALS, UNITS, type Dish, type FoodEntry, type Macros, type Portion, type SavedMeal } from './types'

type Obj = Record<string, unknown>
const obj = (v: unknown): Obj => (typeof v === 'object' && v !== null ? v : {}) as Obj
const text = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 200
const amount = (v: unknown, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max

const macros = (v: unknown): v is Macros => {
  const m = obj(v)
  return amount(m.kcal, 1000) && amount(m.protein, 100) && amount(m.carbs, 100) && amount(m.fat, 100)
}
const isUnit = (v: unknown) => UNITS.includes(v as (typeof UNITS)[number])

export function isDish(v: unknown): v is Dish {
  const d = obj(v)
  return (
    text(d.id) && text(d.name) && isUnit(d.unit) && amount(d.grams, MAX_GRAMS) && d.grams > 0 && macros(d.per100) &&
    (d.source === undefined || d.source === 'own' || d.source === 'online')
  )
}

export function isPortion(v: unknown): v is Portion {
  const p = obj(v)
  return (
    text(p.dishId) && text(p.name) && macros(p.per100) && (p.unit === 'g' || isUnit(p.unit)) &&
    amount(p.grams, MAX_GRAMS) && p.grams > 0 && amount(p.qty, MAX_QTY) && p.qty > 0
  )
}

export function isFoodEntry(v: unknown): v is FoodEntry {
  const e = obj(v)
  return isPortion(v) && text(e.id) && isDayKey(e.date) && MEALS.some((m) => m.id === e.meal) && amount(e.loggedAt, Number.MAX_SAFE_INTEGER)
}

export function isSavedMeal(v: unknown): v is SavedMeal {
  const m = obj(v)
  return text(m.id) && text(m.name) && Array.isArray(m.items) && m.items.length > 0 && m.items.every(isPortion)
}
