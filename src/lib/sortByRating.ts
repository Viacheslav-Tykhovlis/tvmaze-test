import type { Show } from '../api/tvmaze'

/** Returns a new array sorted by rating, highest first. Shows without a rating go last. */
export function sortByRating(shows: readonly Show[]): Show[] {
  return [...shows].sort((a, b) => {
    if (a.rating === b.rating) return 0
    if (a.rating === null) return 1
    if (b.rating === null) return -1
    return b.rating - a.rating
  })
}
