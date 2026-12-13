import { fireEvent, render, screen, within } from '@testing-library/react'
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
