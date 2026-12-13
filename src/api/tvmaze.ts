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

/** Loads the shows. Throws on a network error, a timeout or a non-OK status. */
export async function fetchShows(signal?: AbortSignal): Promise<Show[]> {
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
    const response = await fetch(SHOWS_URL, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`TVmaze responded with status ${response.status}`)
    }
    const data = (await response.json()) as TvmazeShow[]
    return data.map(toShow)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}
