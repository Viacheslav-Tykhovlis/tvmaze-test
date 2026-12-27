import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchShowDetails, fetchShows, searchShows, toShowDetails } from './tvmaze'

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

describe('toShowDetails', () => {
  it('maps all fields of a full show', () => {
    const details = toShowDetails({
      ...rawShow,
      url: 'https://www.tvmaze.com/shows/1/show-1',
      language: 'English',
      genres: ['Drama', 'Thriller'],
      status: 'Ended',
      runtime: null,
      averageRuntime: 45,
      ended: '2013-09-29',
      officialSite: 'https://example.com',
      network: null,
      webChannel: { name: 'Netflix', country: null },
      externals: { imdb: 'tt0903747' },
      summary: '<p>A <b>teacher</b>.</p>',
      _embedded: {
        cast: [
          {
            person: { id: 7, name: 'Bryan Cranston', image: { medium: 'https://example.com/p.jpg' } },
            character: { id: 3, name: 'Walter White' },
          },
          { person: { id: 8, name: 'No Photo', image: null }, character: { id: 4, name: '' } },
        ],
        images: [
          { type: 'banner', resolutions: { original: { url: 'https://example.com/b.jpg' } } },
          { type: 'background', resolutions: { original: { url: 'https://example.com/bg.jpg' } } },
          { type: 'poster', main: true, resolutions: { original: { url: 'https://example.com/m.jpg' } } },
          { type: 'poster', resolutions: { original: null } },
        ],
        akas: [{ name: 'Во все тяжкие', country: { code: 'RU' } }, { name: ' ', country: null }],
      },
    })

    expect(details).toEqual({
      id: 1,
      name: 'Show 1',
      akas: [{ name: 'Во все тяжкие', countryCode: 'RU' }],
      rating: 9.2,
      summary: 'A teacher.',
      genres: ['Drama', 'Thriller'],
      status: 'Ended',
      language: 'English',
      premieredYear: 2008,
      endedYear: 2013,
      runtime: 45,
      channel: { name: 'Netflix', country: null },
      officialSite: 'https://example.com',
      imdbUrl: 'https://www.imdb.com/title/tt0903747/',
      tvmazeUrl: 'https://www.tvmaze.com/shows/1/show-1',
      images: [
        { url: 'https://example.com/m.jpg', type: 'poster' },
        { url: 'https://example.com/bg.jpg', type: 'background' },
      ],
      cast: [
        { key: '7-3', name: 'Bryan Cranston', character: 'Walter White', imageUrl: 'https://example.com/p.jpg' },
        { key: '8-4', name: 'No Photo', character: null, imageUrl: null },
      ],
    })
  })

  it('gives null or empty arrays, never undefined or empty strings, for a show with no data', () => {
    const details = toShowDetails({
      id: 2,
      name: 'Bare',
      premiered: null,
      rating: null,
      image: null,
      officialSite: '',
      summary: '',
    })
    for (const value of Object.values(details)) {
      expect(value).not.toBeUndefined()
      expect(value).not.toBe('')
    }
    expect(details.images).toEqual([])
    expect(details.cast).toEqual([])
    expect(details.officialSite).toBeNull()
  })

  it('drops links that are not http or https', () => {
    for (const bad of ['data:text/html,<b>x</b>', 'javascript:alert(1)', 'ftp://example.com', 'not a url']) {
      const details = toShowDetails({ ...rawShow, officialSite: bad, url: bad })
      expect(details.officialSite).toBeNull()
      expect(details.tvmazeUrl).toBeNull()
    }
    const ok = toShowDetails({ ...rawShow, officialSite: 'http://example.com/a', url: 'https://www.tvmaze.com/shows/1' })
    expect(ok.officialSite).toBe('http://example.com/a')
    expect(ok.tvmazeUrl).toBe('https://www.tvmaze.com/shows/1')
  })

  it('keeps at most 10 images and does not cut a background that comes after many posters', () => {
    const images = Array.from({ length: 15 }, (_, i) => ({
      type: 'poster',
      main: i === 3,
      resolutions: { original: { url: `https://example.com/${i}.jpg` } },
    }))
    images.push({ type: 'background', main: false, resolutions: { original: { url: 'https://example.com/bg.jpg' } } })

    const result = toShowDetails({ ...rawShow, _embedded: { images } }).images

    expect(result).toHaveLength(10)
    expect(result[0].url).toBe('https://example.com/3.jpg')
    expect(result[1]).toEqual({ url: 'https://example.com/bg.jpg', type: 'background' })
  })
})

describe('fetchShowDetails', () => {
  it('requests the show with cast, images and akas embedded', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve(rawShow) })
    vi.stubGlobal('fetch', fetchMock)

    await fetchShowDetails(42)

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.tvmaze.com/shows/42?embed[]=cast&embed[]=images&embed[]=akas',
    )
  })
})
