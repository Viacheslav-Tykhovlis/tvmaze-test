import type { Show } from '../api/tvmaze'
import { ShowCard } from './ShowCard'

export function ShowGrid({ shows, onSelect }: { shows: Show[]; onSelect: (id: number) => void }) {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {shows.map((show) => (
        <ShowCard key={show.id} show={show} onSelect={onSelect} />
      ))}
    </div>
  )
}
