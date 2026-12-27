import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

// 50 shows with ratings 1.0 … 5.9 in id order, so the API order is not the rating order.
const apiShows = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  name: `Show ${i + 1}`,
  premiered: `${2000 + (i % 20)}-01-01`,
  rating: { average: 1 + i / 10 },
  image: { medium: `https://example.com/${i + 1}.jpg`, original: '' },
}))

function mockFetchOk(body: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve(body) }),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('App', () => {
  it('shows the loader, then 24 cards sorted by rating with image, name, year and rating', async () => {
    mockFetchOk(apiShows)
    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')

    const cards = await screen.findAllByTestId('show-card')
    expect(cards).toHaveLength(24)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    const first = within(cards[0])
    expect(first.getByRole('heading')).toHaveTextContent('Show 50')
    expect(first.getByRole('img')).toHaveAttribute('src', 'https://example.com/50.jpg')
    expect(first.getByText('2009')).toBeInTheDocument()
    expect(first.getByLabelText('Рейтинг')).toHaveTextContent('★ 5.9')

    const ratings = cards.map((card) =>
      Number(within(card).getByLabelText('Рейтинг').textContent?.replace('★', '')),
    )
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a))

    expect(screen.getByRole('button', { name: 'Більше' })).toBeInTheDocument()
  })

  it('shows an error message when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити серіали')
    expect(screen.queryByTestId('show-card')).not.toBeInTheDocument()
  })

  it('shows an error message when the server responds with an error status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }))
    render(<App />)

    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })

  it('adds 24 more cards on "Більше" and hides the button when all cards are shown', async () => {
    mockFetchOk(apiShows)
    render(<App />)
    await screen.findAllByTestId('show-card')

    fireEvent.click(screen.getByRole('button', { name: 'Більше' }))
    expect(screen.getAllByTestId('show-card')).toHaveLength(48)

    fireEvent.click(screen.getByRole('button', { name: 'Більше' }))
    expect(screen.getAllByTestId('show-card')).toHaveLength(50)
    expect(screen.queryByRole('button', { name: 'Більше' })).not.toBeInTheDocument()
  })
})

const searchResults = [
  { score: 0.9, show: { ...apiShows[0], id: 101, name: 'Breaking Bad', rating: { average: 9.2 } } },
  { score: 0.8, show: { ...apiShows[0], id: 102, name: 'Breaking Point', rating: { average: 9.5 } } },
  // Fuzzy result whose name does not contain the query: it must be dropped.
  { score: 0.3, show: { ...apiShows[0], id: 103, name: 'Braking News', rating: { average: 9.9 } } },
]

function respond(body: unknown) {
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) })
}

/** Answers the catalog URL with apiShows and the search URL with `search`. */
function mockFetchByUrl(search: (url: string) => Promise<unknown>) {
  const fetchMock = vi.fn((url: string) =>
    url.includes('/search/shows') ? search(url) : respond(apiShows),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function typeQuery(value: string) {
  fireEvent.change(screen.getByLabelText('Пошук за назвою'), { target: { value } })
}

describe('App search', () => {
  it('shows the search field above the catalog', async () => {
    mockFetchByUrl(() => respond([]))
    render(<App />)
    await screen.findAllByTestId('show-card')

    const input = screen.getByRole('searchbox', { name: 'Пошук за назвою' })
    const firstCard = screen.getAllByTestId('show-card')[0]
    expect(input.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows only shows whose name contains the query, sorted by rating', async () => {
    const fetchMock = mockFetchByUrl(() => respond(searchResults))
    render(<App />)
    await screen.findAllByTestId('show-card')

    typeQuery('  BREAKING ')
    expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')

    await waitFor(() => expect(screen.getAllByTestId('show-card')).toHaveLength(2))
    const names = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(names).toEqual(['Breaking Point', 'Breaking Bad'])
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/search/shows?q=BREAKING',
      expect.anything(),
    )
    expect(screen.queryByRole('button', { name: 'Більше' })).not.toBeInTheDocument()
  })

  it('sends one request after typing stops', async () => {
    const fetchMock = mockFetchByUrl(() => respond(searchResults))
    render(<App />)
    await screen.findAllByTestId('show-card')

    typeQuery('b')
    typeQuery('br')
    typeQuery('bre')
    await waitFor(() => expect(screen.getAllByTestId('show-card')).toHaveLength(2))

    const searchCalls = fetchMock.mock.calls.filter(([url]) => url.includes('/search/shows'))
    expect(searchCalls.map(([url]) => url)).toEqual(['https://api.tvmaze.com/search/shows?q=bre'])
  })

  it('shows a message when nothing is found', async () => {
    mockFetchByUrl(() => respond(searchResults))
    render(<App />)
    await screen.findAllByTestId('show-card')

    typeQuery(' qzxjvw ')

    expect(await screen.findByText('За запитом «qzxjvw» нічого не знайдено.')).toBeInTheDocument()
    expect(screen.queryByTestId('show-card')).not.toBeInTheDocument()
  })

  it('shows a search error when the search request fails', async () => {
    mockFetchByUrl(() => Promise.reject(new TypeError('Failed to fetch')))
    render(<App />)
    await screen.findAllByTestId('show-card')

    typeQuery('breaking')

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося виконати пошук')
    expect(screen.queryByTestId('show-card')).not.toBeInTheDocument()
  })

  it('repeats the same search on "Спробувати ще раз" after an error', async () => {
    let searchCalls = 0
    mockFetchByUrl(() => {
      searchCalls += 1
      return searchCalls === 1 ? Promise.reject(new TypeError('Failed to fetch')) : respond(searchResults)
    })
    render(<App />)
    await screen.findAllByTestId('show-card')

    typeQuery('breaking')
    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося виконати пошук')

    fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))
    expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')

    await waitFor(() => expect(screen.getAllByTestId('show-card')).toHaveLength(2))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(searchCalls).toBe(2)
  })

  it('does not show "Спробувати ще раз" when the catalog fails to load', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    render(<App />)

    await screen.findByRole('alert')
    expect(screen.queryByRole('button', { name: 'Спробувати ще раз' })).not.toBeInTheDocument()
  })

  it('shows the first 24 catalog cards again when the field is cleared', async () => {
    mockFetchByUrl(() => respond(searchResults))
    render(<App />)
    await screen.findAllByTestId('show-card')
    fireEvent.click(screen.getByRole('button', { name: 'Більше' }))
    expect(screen.getAllByTestId('show-card')).toHaveLength(48)

    typeQuery('breaking')
    await waitFor(() => expect(screen.getAllByTestId('show-card')).toHaveLength(2))

    typeQuery('')
    expect(screen.getAllByTestId('show-card')).toHaveLength(24)
    expect(screen.getByRole('button', { name: 'Більше' })).toBeInTheDocument()
  })
})

describe('App theme', () => {
  it('toggles between the light and the dark theme and saves the choice', async () => {
    mockFetchOk(apiShows)
    render(<App />)
    await screen.findAllByTestId('show-card')
    const root = document.documentElement

    expect(root).not.toHaveClass('dark')
    fireEvent.click(screen.getByRole('button', { name: 'Увімкнути темну тему' }))
    expect(root).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')

    fireEvent.click(screen.getByRole('button', { name: 'Увімкнути світлу тему' }))
    expect(root).not.toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('light')
  })

  it('keeps the saved theme after a new render', async () => {
    localStorage.setItem('theme', 'dark')
    mockFetchOk(apiShows)
    render(<App />)
    await screen.findAllByTestId('show-card')

    expect(document.documentElement).toHaveClass('dark')
    expect(screen.getByRole('button', { name: 'Увімкнути світлу тему' })).toBeInTheDocument()
  })
})

describe('App show modal', () => {
  const fullDetails = {
    id: 50,
    name: 'Show 50',
    url: 'https://www.tvmaze.com/shows/50',
    premiered: '2010-05-01',
    ended: '2012-06-01',
    rating: { average: 5.9 },
    image: null,
    genres: ['Drama'],
    type: 'Scripted',
    schedule: { time: '21:00', days: ['Sunday'] },
    status: 'Ended',
    summary: '<p>About <b>Show 50</b>.</p>',
    _embedded: {
      cast: [
        {
          person: { id: 1, name: 'Actor One', image: { medium: 'https://example.com/a.jpg' } },
          character: { id: 1, name: 'Hero' },
        },
      ],
      images: [
        { type: 'poster', resolutions: { original: { url: 'https://example.com/p1.jpg' } } },
        { type: 'background', resolutions: { original: { url: 'https://example.com/b1.jpg' } } },
      ],
      akas: [{ name: 'Шоу 50', country: { code: 'UA' } }],
    },
  }

  /** The catalog request gets apiShows, a details request gets `details`. */
  function mockApi(details: unknown) {
    const fetchMock = vi.fn((url: string) =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(url.includes('/shows/') ? details : apiShows),
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }

  async function openFirstCard() {
    const cards = await screen.findAllByTestId('show-card')
    fireEvent.click(within(cards[0]).getByRole('button', { name: 'Show 50' }))
    await screen.findByRole('heading', { level: 2, name: /Show 50|Шоу 50/ })
    return screen.getByRole('dialog')
  }

  it('opens the details of the clicked show', async () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['uk-UA', 'en'])
    const fetchMock = mockApi(fullDetails)
    render(<App />)

    const dialog = await openFirstCard()

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/shows/50?embed[]=cast&embed[]=images&embed[]=akas',
      expect.anything(),
    )
    const modal = within(dialog)
    expect(modal.getByRole('heading', { level: 2 })).toHaveTextContent('Шоу 50')
    expect(modal.getByText('Оригінальна назва: Show 50')).toBeInTheDocument()
    expect(modal.getByLabelText('Рейтинг')).toHaveTextContent('★ 5.9')
    expect(modal.getByText('2010–2012')).toBeInTheDocument()
    expect(modal.getByText('Завершено')).toBeInTheDocument()
    // Type and schedule are not shown, even when the API has them.
    expect(modal.queryByText('Тип')).not.toBeInTheDocument()
    expect(modal.queryByText('Розклад')).not.toBeInTheDocument()
    expect(modal.queryByText(/21:00/)).not.toBeInTheDocument()
    expect(modal.getByText('About Show 50.')).toBeInTheDocument()
    expect(modal.getByText('Actor One')).toBeInTheDocument()
    expect(modal.getByText('Hero')).toBeInTheDocument()
    // Backgrounds come before posters (no image is marked main here).
    expect(modal.getByRole('img', { name: /кадр 1/ })).toHaveAttribute('src', 'https://example.com/b1.jpg')

    fireEvent.click(modal.getByRole('button', { name: 'Вперед →' }))
    expect(modal.getByRole('img', { name: /постер 2/ })).toHaveAttribute('src', 'https://example.com/p1.jpg')
    expect(modal.getByText('2 / 2')).toBeInTheDocument()
  })

  it('uses navigator.language when navigator.languages is empty', async () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue([])
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('uk-UA')
    mockApi(fullDetails)
    render(<App />)

    const dialog = await openFirstCard()

    expect(within(dialog).getByRole('heading', { level: 2 })).toHaveTextContent('Шоу 50')
  })

  it('closes by the close button, by Esc and by a click outside, but not by a click inside', async () => {
    mockApi(fullDetails)
    render(<App />)

    await openFirstCard()
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await openFirstCard()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    const dialog = await openFirstCard()
    fireEvent.mouseDown(dialog)
    fireEvent.click(dialog)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    const backdrop = screen.getByTestId('modal-backdrop')
    fireEvent.mouseDown(backdrop)
    fireEvent.click(backdrop)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('stays open when a text selection starts inside and ends on the backdrop', async () => {
    mockApi(fullDetails)
    render(<App />)

    const dialog = await openFirstCard()
    fireEvent.mouseDown(within(dialog).getByText('About Show 50.'))
    fireEvent.mouseUp(screen.getByTestId('modal-backdrop'))
    fireEvent.click(screen.getByTestId('modal-backdrop'))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('keeps Tab focus inside the modal', async () => {
    mockApi({ ...fullDetails, officialSite: 'https://example.com/site' })
    render(<App />)

    const dialog = await openFirstCard()
    const close = within(dialog).getByRole('button', { name: 'Закрити' })
    const lastLink = within(dialog).getByRole('link', { name: 'TVmaze' })
    expect(close).toHaveFocus()

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(lastLink).toHaveFocus()

    fireEvent.keyDown(document, { key: 'Tab' })
    expect(close).toHaveFocus()

    // Focus that got outside somehow is brought back.
    screen.getByRole('searchbox').focus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(close).toHaveFocus()
  })

  it('hides gallery images and cast photos that fail to load', async () => {
    mockApi(fullDetails)
    render(<App />)

    const dialog = await openFirstCard()
    const modal = within(dialog)

    fireEvent.error(modal.getByRole('img', { name: /кадр 1/ }))
    expect(modal.getByRole('img', { name: /постер 1/ })).toHaveAttribute('src', 'https://example.com/p1.jpg')
    expect(modal.queryByRole('button', { name: 'Вперед →' })).not.toBeInTheDocument()

    fireEvent.error(modal.getByRole('img', { name: /постер 1/ }))
    expect(modal.queryByRole('region', { name: 'Зображення' })).not.toBeInTheDocument()

    fireEvent.error(modal.getByRole('img', { name: 'Actor One' }))
    expect(modal.queryByRole('img', { name: 'Actor One' })).not.toBeInTheDocument()
    expect(modal.getByText('Actor One')).toBeInTheDocument()
  })

  it('shows no undefined, null or empty fields for a show with no optional data', async () => {
    mockApi({ id: 50, name: 'Show 50', premiered: null, rating: null, image: null, summary: '' })
    render(<App />)

    const dialog = await openFirstCard()

    expect(dialog.textContent).not.toMatch(/undefined|null|NaN/)
    expect(within(dialog).queryByLabelText('Рейтинг')).not.toBeInTheDocument()
    expect(within(dialog).queryByText('Оригінальна назва', { exact: false })).not.toBeInTheDocument()
    expect(within(dialog).queryByRole('heading', { level: 3 })).not.toBeInTheDocument()
    expect(within(dialog).queryByRole('img')).not.toBeInTheDocument()
    expect(dialog.querySelector('dl')).toBeNull()
    for (const element of dialog.querySelectorAll('h2, h3, p, dd, li, a')) {
      expect(element.textContent?.trim()).not.toBe('')
    }
  })

  it('shows an error with a retry inside the modal when the details fail to load', async () => {
    let failDetails = true
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.includes('/shows/') && failDetails) return Promise.reject(new Error('offline'))
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve(url.includes('/shows/') ? fullDetails : apiShows),
        })
      }),
    )
    render(<App />)

    const cards = await screen.findAllByTestId('show-card')
    fireEvent.click(within(cards[0]).getByRole('button', { name: 'Show 50' }))
    const alert = await within(screen.getByRole('dialog')).findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити дані про серіал')

    failDetails = false
    fireEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще раз' }))
    expect(await screen.findByText('About Show 50.')).toBeInTheDocument()
  })
})
