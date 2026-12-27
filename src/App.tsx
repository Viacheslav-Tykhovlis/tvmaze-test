import { useCallback, useState } from 'react'
import type { Show } from './api/tvmaze'
import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { SearchBox } from './components/SearchBox'
import { ShowGrid } from './components/ShowGrid'
import { ShowModal } from './components/ShowModal'
import { ThemeToggle } from './components/ThemeToggle'
import { useShowSearch } from './hooks/useShowSearch'
import { useShows } from './hooks/useShows'
import { useTheme } from './hooks/useTheme'

const PAGE_SIZE = 24
const SEARCH_ERROR =
  'Не вдалося виконати пошук. Перевірте підключення до інтернету та спробуйте ще раз.'

function App() {
  const state = useShows()
  const { theme, toggle } = useTheme()
  const [query, setQuery] = useState('')
  const search = useShowSearch(query)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  // Only in React state, not in the URL: a reload shows the catalog, not the modal.
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const closeModal = useCallback(() => setSelectedId(null), [])

  function handleQueryChange(value: string) {
    setQuery(value)
    setVisibleCount(PAGE_SIZE)
  }

  function renderShows(shows: Show[]) {
    return (
      <>
        <ShowGrid shows={shows.slice(0, visibleCount)} onSelect={setSelectedId} />
        {visibleCount < shows.length && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              className="rounded-lg bg-amber-400 px-8 py-3 font-semibold text-slate-900 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
            >
              Більше
            </button>
          </div>
        )}
      </>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">Каталог серіалів</h1>
          <ThemeToggle theme={theme} onToggle={toggle} />
        </header>
        <SearchBox value={query} onChange={handleQueryChange} />

        {search.status === 'idle' ? (
          <>
            {state.status === 'loading' && <Loader />}
            {state.status === 'error' && <ErrorMessage />}
            {state.status === 'success' && renderShows(state.shows)}
          </>
        ) : (
          <>
            {search.status === 'loading' && <Loader />}
            {search.status === 'error' && <ErrorMessage message={SEARCH_ERROR} onRetry={search.retry} />}
            {search.status === 'success' &&
              (search.shows.length > 0 ? (
                renderShows(search.shows)
              ) : (
                <p className="py-24 text-center text-slate-600 dark:text-slate-300">
                  За запитом «{query.trim()}» нічого не знайдено.
                </p>
              ))}
          </>
        )}
      </div>
      {selectedId !== null && <ShowModal showId={selectedId} onClose={closeModal} />}
    </main>
  )
}

export default App
