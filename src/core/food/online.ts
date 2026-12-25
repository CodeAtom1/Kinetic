import type { Dish, Unit } from './types'

/** Open Food Facts (openfoodfacts.org), data under the Open Database Licence. */
export function searchUrl(query: string): string {
  const params = {
    q: query,
    page_size: '30',
    fields: 'code,product_name,brands,serving_quantity,nutriments,ingredients_analysis_tags',
  }
  const text = Object.entries(params).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')
  return `https://search.openfoodfacts.org/search?${text}`
}

type Obj = Record<string, unknown>
const obj = (v: unknown): Obj => (typeof v === 'object' && v !== null ? v : {}) as Obj
const number = (v: unknown, max: number): number | undefined => {
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= max ? Math.round(n * 10) / 10 : undefined
}

/**
 * Keeps products that have calories and are not marked as containing meat, fish or eggs.
 * Anyone can edit that database, so every field is checked.
 */
export function parseSearch(response: unknown): Dish[] {
  const products = obj(response).hits
  if (!Array.isArray(products)) return []
  const dishes = new Map<string, Dish>()
  for (const raw of products) {
    const p = obj(raw)
    const n = obj(p.nutriments)
    const code = typeof p.code === 'string' && /^\d{4,20}$/.test(p.code) ? p.code : undefined
    const title = typeof p.product_name === 'string' ? p.product_name.trim() : ''
    const kcal = number(n['energy-kcal_100g'], 1000)
    if (!code || !title || kcal === undefined) continue
    const tags = Array.isArray(p.ingredients_analysis_tags) ? p.ingredients_analysis_tags : []
    if (tags.includes('en:non-vegetarian')) continue
    const first: unknown = Array.isArray(p.brands) ? p.brands[0] : typeof p.brands === 'string' ? p.brands.split(',')[0] : ''
    // Brands may carry a language prefix, such as "xx:Amul".
    const brand = typeof first === 'string' ? first.replace(/^[a-z]{2}:/, '').trim() : ''
    const serving = number(p.serving_quantity, 2000)
    const unit: Unit = 'serving'
    dishes.set(code, {
      id: `off-${code}`,
      name: (brand ? `${title} (${brand})` : title).slice(0, 120),
      unit,
      grams: serving || 100,
      per100: {
        kcal,
        protein: number(n.proteins_100g, 100) ?? 0,
        carbs: number(n.carbohydrates_100g, 100) ?? 0,
        fat: number(n.fat_100g, 100) ?? 0,
      },
      source: 'online',
    })
  }
  return [...dishes.values()]
}
