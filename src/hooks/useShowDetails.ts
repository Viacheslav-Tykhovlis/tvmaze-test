import { useCallback, useEffect, useState } from 'react'
import { fetchShowDetails, type ShowDetails } from '../api/tvmaze'

export type ShowDetailsState =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'success'; details: ShowDetails }

type Result = { key: string; status: 'error' } | { key: string; status: 'success'; details: ShowDetails }

/** Loads the details of one show. The request is aborted when the id changes or the modal closes. */
export function useShowDetails(id: number): ShowDetailsState {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const key = `${attempt}:${id}`
  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    fetchShowDetails(id, controller.signal)
      .then((details) => setResult({ key, status: 'success', details }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ key, status: 'error' })
      })
    return () => controller.abort()
  }, [id, key])

  if (result?.key !== key) return { status: 'loading' }
  return result.status === 'success' ? { status: 'success', details: result.details } : { status: 'error', retry }
}
