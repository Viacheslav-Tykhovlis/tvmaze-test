import { nameMatches } from '../lib/nameMatches'
import { summaryToText } from '../lib/summaryText'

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

export type Aka = { name: string; countryCode: string | null }
export type GalleryImage = { url: string; type: 'poster' | 'background' }
export type CastMember = { key: string; name: string; character: string | null; imageUrl: string | null }

/** Show details. Optional values are null or an empty array, never undefined or ''. */
export type ShowDetails = {
  id: number
  name: string
  akas: Aka[]
  rating: number | null
  summary: string | null
  genres: string[]
  status: string | null
  language: string | null
  premieredYear: number | null
  endedYear: number | null
  runtime: number | null
  channel: { name: string; country: string | null } | null
  officialSite: string | null
  imdbUrl: string | null
  tvmazeUrl: string | null
  images: GalleryImage[]
  cast: CastMember[]
}

type TvmazeChannel = { name: string | null; country: { name: string | null } | null } | null

export type TvmazeShowDetails = TvmazeShow & {
  url?: string | null
  language?: string | null
  genres?: string[] | null
  status?: string | null
  runtime?: number | null
  averageRuntime?: number | null
  ended?: string | null
  officialSite?: string | null
  network?: TvmazeChannel
  webChannel?: TvmazeChannel
  externals?: { imdb?: string | null } | null
  summary?: string | null
  _embedded?: {
    cast?: {
      person: { id: number; name: string | null; image: { medium: string | null } | null }
      character: { id: number; name: string | null } | null
    }[]
    images?: {
      type: string | null
      main?: boolean
      resolutions: { original?: { url: string | null } | null } | null
    }[]
    akas?: { name: string | null; country: { code: string | null } | null }[]
  }
}

export const MAX_GALLERY_IMAGES = 10

/** A trimmed non-empty string, or null. */
function text(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/** The URL if it is http or https, else null. */
function webUrl(value: string | null | undefined): string | null {
  const candidate = text(value)
  if (!candidate) return null
  try {
    const { protocol } = new URL(candidate)
    return protocol === 'http:' || protocol === 'https:' ? candidate : null
  } catch {
    return null
  }
}

function yearOf(date: string | null | undefined): number | null {
  const year = date ? Number.parseInt(date.slice(0, 4), 10) : NaN
  return Number.isNaN(year) ? null : year
}

function positive(value: number | null | undefined): number | null {
  return typeof value === 'number' && value > 0 ? value : null
}

function toChannel(raw: TvmazeChannel | undefined): ShowDetails['channel'] {
  const name = text(raw?.name)
  return name ? { name, country: text(raw?.country?.name) } : null
}

export function toShowDetails(raw: TvmazeShowDetails): ShowDetails {
  const embedded = raw._embedded ?? {}
  const imdb = text(raw.externals?.imdb)

  const images: GalleryImage[] = []
  // The main image first, then backgrounds (closest to screenshots), then posters, so the
  // 10-image limit does not cut the few backgrounds that come after many posters.
  const rank = (image: { type: string | null; main?: boolean }) =>
    image.main ? 0 : image.type === 'background' ? 1 : 2
  const rawImages = [...(embedded.images ?? [])].sort((a, b) => rank(a) - rank(b))
  for (const image of rawImages) {
    const url = text(image.resolutions?.original?.url)
    if (url && (image.type === 'poster' || image.type === 'background')) images.push({ url, type: image.type })
  }

  const cast: CastMember[] = []
  for (const member of embedded.cast ?? []) {
    const name = text(member.person.name)
    if (!name) continue
    cast.push({
      key: `${member.person.id}-${member.character?.id ?? 0}`,
      name,
      character: text(member.character?.name),
      imageUrl: text(member.person.image?.medium),
    })
  }

  const akas: Aka[] = []
  for (const aka of embedded.akas ?? []) {
    const name = text(aka.name)
    if (name) akas.push({ name, countryCode: text(aka.country?.code) })
  }

  return {
    id: raw.id,
    name: raw.name,
    akas,
    rating: raw.rating?.average ?? null,
    summary: summaryToText(raw.summary),
    genres: (raw.genres ?? []).map((genre) => text(genre)).filter((genre) => genre !== null),
    status: text(raw.status),
    language: text(raw.language),
    premieredYear: yearOf(raw.premiered),
    endedYear: yearOf(raw.ended),
    runtime: positive(raw.runtime) ?? positive(raw.averageRuntime),
    channel: toChannel(raw.network) ?? toChannel(raw.webChannel),
    officialSite: webUrl(raw.officialSite),
    imdbUrl: imdb ? `https://www.imdb.com/title/${encodeURIComponent(imdb)}/` : null,
    tvmazeUrl: webUrl(raw.url),
    images: images.slice(0, MAX_GALLERY_IMAGES),
    cast,
  }
}

export function showDetailsUrl(id: number): string {
  return `https://api.tvmaze.com/shows/${id}?embed[]=cast&embed[]=images&embed[]=akas`
}

/** Loads one show with its cast, images and alternative names. Throws like fetchShows. */
export async function fetchShowDetails(id: number, signal?: AbortSignal): Promise<ShowDetails> {
  const data = await fetchJson<TvmazeShowDetails>(showDetailsUrl(id), signal)
  return toShowDetails(data)
}
