import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchShows, searchShows } from './tvmaze'

const rawShow = {
  id: 1,
  name: 'Show 1',
  premiered: '2008-01-20',
  rating: { average: 9.2 },
  image: { medium: 'https://example.com/1.jpg', original: '' },
}

/** A fetch mock that never answers but rejects when its signal aborts, like the real fetch. */
function hangingFetch() {
  return vi.fn((_url: string, init?: RequestInit) => {
    return new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () =>
        reject(new DOMException('The operation was aborted.', 'AbortError')),
      )
    })
  })
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('fetchShows', () => {
  it('works in browsers without AbortSignal.any and AbortSignal.timeout', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve([rawShow]) }),
    )
    const original = { any: AbortSignal.any, timeout: AbortSignal.timeout }
    const signalStatics = AbortSignal as unknown as Record<string, unknown>
    signalStatics.any = undefined
    signalStatics.timeout = undefined
    try {
      await expect(fetchShows(new AbortController().signal)).resolves.toEqual([
        { id: 1, name: 'Show 1', year: 2008, rating: 9.2, imageUrl: 'https://example.com/1.jpg' },
      ])
    } finally {
      signalStatics.any = original.any
      signalStatics.timeout = original.timeout
    }
  })

  it('rejects when the server does not answer within 10 seconds', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', hangingFetch())

    const result = fetchShows()
    const assertion = expect(result).rejects.toThrow()
    await vi.advanceTimersByTimeAsync(10_000)
    await assertion
  })

  it('does not time out before 10 seconds', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', hangingFetch())

    let settled = false
    fetchShows().then(
      () => (settled = true),
      () => (settled = true),
    )
    await vi.advanceTimersByTimeAsync(9_999)
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(settled).toBe(true)
  })

  it('aborts the request when the caller aborts', async () => {
    vi.stubGlobal('fetch', hangingFetch())
    const controller = new AbortController()

    const result = fetchShows(controller.signal)
    controller.abort()
    await expect(result).rejects.toThrow()
  })
})

describe('searchShows', () => {
  it('requests the encoded query and keeps only shows whose name contains it', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve([
          { score: 0.9, show: { ...rawShow, id: 1, name: 'Tom & Jerry' } },
          { score: 0.5, show: { ...rawShow, id: 2, name: 'Tom and Jerry Tales' } },
          { score: 0.4, show: { ...rawShow, id: 3, name: 'THE TOM & JERRY SHOW' } },
        ]),
    })
    vi.stubGlobal('fetch', fetchMock)

    const shows = await searchShows('  tom & jerry ')

    expect(fetchMock.mock.calls[0][0]).toBe('https://api.tvmaze.com/search/shows?q=tom%20%26%20jerry')
    expect(shows.map((show) => show.name)).toEqual(['Tom & Jerry', 'THE TOM & JERRY SHOW'])
    expect(shows[0]).toEqual({
      id: 1,
      name: 'Tom & Jerry',
      year: 2008,
      rating: 9.2,
      imageUrl: 'https://example.com/1.jpg',
    })
  })

  it('rejects on a non-OK status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
    await expect(searchShows('bad')).rejects.toThrow()
  })
})
