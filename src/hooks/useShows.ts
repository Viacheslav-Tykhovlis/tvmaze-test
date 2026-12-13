import { useEffect, useState } from 'react'
import { fetchShows, type Show } from '../api/tvmaze'
import { sortByRating } from '../lib/sortByRating'

export type ShowsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; shows: Show[] }

export function useShows(): ShowsState {
  const [state, setState] = useState<ShowsState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchShows(controller.signal)
      .then((shows) => setState({ status: 'success', shows: sortByRating(shows) }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' })
      })
    return () => controller.abort()
  }, [])

  return state
}
