import { parseSearch, searchUrl } from '../../core/food/online'
import type { Dish } from '../../core/food/types'

/** Sends the search words to Open Food Facts. Only ever called from a tap: the service limits searches. */
export async function searchOnline(query: string): Promise<Dish[]> {
  const response = await fetch(searchUrl(query), { signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error(`Search failed: ${response.status}`)
  return parseSearch(await response.json())
}
