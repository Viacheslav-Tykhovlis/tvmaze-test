import { nameMatches } from '../lib/nameMatches'

export type Show = {
  id: number
  name: string
  year: number | null
  rating: number | null
  imageUrl: string | null
}

type TvmazeShow = {
  id: number
  name: string
  premiered: string | null
  rating: { average: number | null } | null
  image: { medium: string; original: string } | null
}

export const SHOWS_URL = 'https://api.tvmaze.com/shows?page=0'
export const SEARCH_URL = 'https://api.tvmaze.com/search/shows'
const TIMEOUT_MS = 10_000

export function toShow(raw: TvmazeShow): Show {
  const year = raw.premiered ? Number.parseInt(raw.premiered.slice(0, 4), 10) : NaN
  return {
    id: raw.id,
    name: raw.name,
    year: Number.isNaN(year) ? null : year,
    rating: raw.rating?.average ?? null,
    imageUrl: raw.image?.medium ?? null,
  }
}

/** GETs JSON. Throws on a network error, a 10 s timeout, an abort or a non-OK status. */
async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  // A plain AbortController + setTimeout instead of AbortSignal.any/timeout,
  // which older browsers (e.g. Safari before 17.4) do not have.
  const controller = new AbortController()
  const abort = () => controller.abort()
  const timer = setTimeout(abort, TIMEOUT_MS)
  if (signal) {
    if (signal.aborted) abort()
    else signal.addEventListener('abort', abort, { once: true })
  }

  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`TVmaze responded with status ${response.status}`)
    }
    return (await response.json()) as T
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}

/** Loads the shows. Throws on a network error, a timeout or a non-OK status. */
export async function fetchShows(signal?: AbortSignal): Promise<Show[]> {
  const data = await fetchJson<TvmazeShow[]>(SHOWS_URL, signal)
  return data.map(toShow)
}

/**
 * Searches shows by name. The TVmaze search is fuzzy, so only shows whose name
 * contains the query are kept. Throws like fetchShows.
 */
export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const url = `${SEARCH_URL}?q=${encodeURIComponent(query.trim())}`
  const data = await fetchJson<{ score: number; show: TvmazeShow }[]>(url, signal)
  return data.map((result) => toShow(result.show)).filter((show) => nameMatches(show.name, query))
}
