import { useState } from 'react'
import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { ShowGrid } from './components/ShowGrid'
import { useShows } from './hooks/useShows'

const PAGE_SIZE = 24

function App() {
  const state = useShows()
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  return (
    <main className="min-h-screen bg-slate-900 px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-3xl font-bold">Каталог серіалів</h1>

        {state.status === 'loading' && <Loader />}
        {state.status === 'error' && <ErrorMessage />}
        {state.status === 'success' && (
          <>
            <ShowGrid shows={state.shows.slice(0, visibleCount)} />
            {visibleCount < state.shows.length && (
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
        )}
      </div>
    </main>
  )
}

export default App
