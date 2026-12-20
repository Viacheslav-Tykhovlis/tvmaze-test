import { useCallback, useEffect, useState } from 'react'
import { searchShows, type Show } from '../api/tvmaze'
import { sortByRating } from '../lib/sortByRating'

export const SEARCH_DEBOUNCE_MS = 300

export type ShowSearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'success'; shows: Show[] }

/** `key` is the query and the attempt number, so a retry of the same query counts as new. */
type Result = { key: string; status: 'error' } | { key: string; status: 'success'; shows: Show[] }

/** Searches shows by name 300 ms after the query stops changing. An empty query means idle. */
export function useShowSearch(query: string): ShowSearchState {
  const trimmed = query.trim()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const key = `${attempt}:${trimmed}`
  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  useEffect(() => {
    if (!trimmed) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      searchShows(trimmed, controller.signal)
        .then((shows) => setResult({ key, status: 'success', shows: sortByRating(shows) }))
        .catch(() => {
          if (!controller.signal.aborted) setResult({ key, status: 'error' })
        })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmed, key])

  if (!trimmed) return { status: 'idle' }
  // Until the result for the current query and attempt arrives (debounce or request), show loading.
  if (result?.key !== key) return { status: 'loading' }
  return result.status === 'success' ? { status: 'success', shows: result.shows } : { status: 'error', retry }
}
