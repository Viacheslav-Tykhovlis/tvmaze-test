import { describe, expect, it } from 'vitest'
import type { Show } from '../api/tvmaze'
import { sortByRating } from './sortByRating'

const show = (id: number, rating: number | null): Show => ({
  id,
  name: `Show ${id}`,
  year: 2000,
  rating,
  imageUrl: null,
})

describe('sortByRating', () => {
  it('sorts from the highest rating to the lowest', () => {
    const result = sortByRating([show(1, 6.5), show(2, 9.1), show(3, 7.8)])
    expect(result.map((s) => s.id)).toEqual([2, 3, 1])
  })

  it('puts shows without a rating last', () => {
    const result = sortByRating([show(1, null), show(2, 5), show(3, null), show(4, 8)])
    expect(result.map((s) => s.id)).toEqual([4, 2, 1, 3])
  })

  it('does not change the input array', () => {
    const input = [show(1, 1), show(2, 2)]
    sortByRating(input)
    expect(input.map((s) => s.id)).toEqual([1, 2])
  })
})
