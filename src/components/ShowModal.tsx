import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { ShowDetails } from '../api/tvmaze'
import { useShowDetails } from '../hooks/useShowDetails'
import { pickLocalizedName } from '../lib/localizedName'
import { ErrorMessage } from './ErrorMessage'
import { ImageGallery } from './ImageGallery'
import { Loader } from './Loader'

const DETAILS_ERROR =
  'Не вдалося завантажити дані про серіал. Перевірте підключення до інтернету та спробуйте ще раз.'

const STATUS: Record<string, string> = {
  Running: 'Виходить',
  Ended: 'Завершено',
  'To Be Determined': 'Майбутнє невідоме',
  'In Development': 'У розробці',
}

function years(details: ShowDetails): string | null {
  const { premieredYear: start, endedYear: end } = details
  if (start === null) return null
  if (end !== null) return end === start ? String(start) : `${start}–${end}`
  return details.status === 'Running' ? `з ${start}` : String(start)
}

/** Rows with a null value are left out. */
function detailRows(details: ShowDetails): [string, string][] {
  const rows: [string, string | null][] = [
    ['Жанри', details.genres.length > 0 ? details.genres.join(', ') : null],
    ['Статус', details.status ? (STATUS[details.status] ?? details.status) : null],
    ['Мова', details.language],
    ['Роки показу', years(details)],
    ['Тривалість серії', details.runtime !== null ? `${details.runtime} хв` : null],
    [
      'Канал',
      details.channel
        ? [details.channel.name, details.channel.country].filter(Boolean).join(', ')
        : null,
    ],
  ]
  return rows.filter((row): row is [string, string] => row[1] !== null)
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </section>
  )
}

/** The actor photo, or a grey circle when there is none or it fails to load. */
function CastPhoto({ url, name }: { url: string | null; name: string }) {
  const [broken, setBroken] = useState(false)
  if (!url || broken) {
    return <span aria-hidden="true" className="size-12 shrink-0 rounded-full bg-slate-200 dark:bg-slate-700" />
  }
  return (
    <img
      src={url}
      alt={name}
      loading="lazy"
      onError={() => setBroken(true)}
      className="size-12 shrink-0 rounded-full object-cover"
    />
  )
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

function Details({ details }: { details: ShowDetails }) {
  // Some environments return an empty navigator.languages; then fall back to navigator.language.
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
  const localized = pickLocalizedName(details.akas, languages, details.name)
  const rows = detailRows(details)
  const links = [
    ['Офіційний сайт', details.officialSite],
    ['IMDb', details.imdbUrl],
    ['TVmaze', details.tvmazeUrl],
  ].filter((link): link is [string, string] => link[1] !== null)

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1 pr-12">
        <h2 id="show-modal-title" className="text-2xl font-bold">
          {localized ?? details.name}
        </h2>
        {localized && (
          <p className="text-slate-600 dark:text-slate-400">Оригінальна назва: {details.name}</p>
        )}
        {details.rating !== null && (
          <p className="font-medium text-amber-600 dark:text-amber-400" aria-label="Рейтинг">
            ★ {details.rating.toFixed(1)}
          </p>
        )}
      </header>

      <ImageGallery images={details.images} showName={details.name} />

      {rows.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-600 dark:text-slate-400">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {details.summary && (
        <Section title="Опис">
          <p className="leading-relaxed">{details.summary}</p>
        </Section>
      )}

      {details.cast.length > 0 && (
        <Section title="Актори">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {details.cast.map((member) => (
              <li key={member.key} className="flex items-center gap-3">
                <CastPhoto url={member.imageUrl} name={member.name} />
                <span className="flex flex-col">
                  <span className="font-medium">{member.name}</span>
                  {member.character && (
                    <span className="text-sm text-slate-600 dark:text-slate-400">{member.character}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {links.length > 0 && (
        <Section title="Посилання">
          <ul className="flex flex-wrap gap-4">
            {links.map(([label, url]) => (
              <li key={label}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-700 underline hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}

/** Closes by the button, Esc, or a click on the backdrop. Tab focus stays inside. */
export function ShowModal({ showId, onClose }: { showId: number; onClose: () => void }) {
  const state = useShowDetails(showId)
  const closeButton = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  // Where the mouse went down: a text selection that starts inside and ends on the backdrop
  // also fires a click on the backdrop, and that click must not close the modal.
  const pressedOnBackdrop = useRef(false)

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialog.current) return
      const focusable = [...dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      const inside = dialog.current.contains(active)
      if (event.shiftKey && (!inside || active === first)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (!inside || active === last)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [onClose])

  return (
    <div
      data-testid="modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
      onMouseDown={(event) => {
        pressedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (pressedOnBackdrop.current && event.target === event.currentTarget) onClose()
        pressedOnBackdrop.current = false
      }}
    >
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={state.status === 'success' ? 'show-modal-title' : undefined}
        aria-label={state.status === 'success' ? undefined : 'Дані про серіал'}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 text-slate-900 shadow-2xl ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-white/10"
      >
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label="Закрити"
          className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full text-xl text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-amber-400 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          ✕
        </button>
        {state.status === 'loading' && <Loader />}
        {state.status === 'error' && (
          <div className="py-12">
            <ErrorMessage message={DETAILS_ERROR} onRetry={state.retry} />
          </div>
        )}
        {state.status === 'success' && <Details details={state.details} />}
      </div>
    </div>
  )
}
