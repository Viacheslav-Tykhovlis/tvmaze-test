import type { Show } from '../api/tvmaze'

export function ShowCard({ show, onSelect }: { show: Show; onSelect: (id: number) => void }) {
  return (
    <article
      data-testid="show-card"
      className="relative flex flex-col overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-xl focus-within:ring-2 focus-within:ring-amber-400 dark:bg-slate-800 dark:ring-white/10"
    >
      {show.imageUrl ? (
        <img
          src={show.imageUrl}
          alt={show.name}
          loading="lazy"
          className="aspect-[2/3] w-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={show.name}
          className="aspect-[2/3] w-full bg-slate-200 dark:bg-slate-700"
        />
      )}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="font-semibold text-slate-900 dark:text-slate-50">
          {/* The button covers the whole card (after:inset-0), so a click anywhere opens the details. */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onSelect(show.id)}
            className="text-left after:absolute after:inset-0 after:content-[''] focus:outline-none"
          >
            {/* The clamp is on a span inside the button: on the h2 it does not cut the button's text. */}
            <span className="line-clamp-2">{show.name}</span>
          </button>
        </h2>
        <div className="mt-auto flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-slate-400">{show.year ?? '—'}</span>
          <span className="font-medium text-amber-600 dark:text-amber-400" aria-label="Рейтинг">
            ★ {show.rating !== null ? show.rating.toFixed(1) : '—'}
          </span>
        </div>
      </div>
    </article>
  )
}
