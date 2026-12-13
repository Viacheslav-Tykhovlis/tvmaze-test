import type { Show } from '../api/tvmaze'

export function ShowCard({ show }: { show: Show }) {
  return (
    <article
      data-testid="show-card"
      className="flex flex-col overflow-hidden rounded-xl bg-slate-800 shadow-lg ring-1 ring-white/10"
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
          className="aspect-[2/3] w-full bg-slate-700"
        />
      )}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="line-clamp-2 font-semibold text-slate-50">{show.name}</h2>
        <div className="mt-auto flex items-center justify-between text-sm">
          <span className="text-slate-400">{show.year ?? '—'}</span>
          <span className="font-medium text-amber-400" aria-label="Рейтинг">
            ★ {show.rating !== null ? show.rating.toFixed(1) : '—'}
          </span>
        </div>
      </div>
    </article>
  )
}
