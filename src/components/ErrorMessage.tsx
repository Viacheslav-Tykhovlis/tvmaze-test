const DEFAULT_MESSAGE =
  'Не вдалося завантажити серіали. Перевірте підключення до інтернету та оновіть сторінку.'

export function ErrorMessage({
  message = DEFAULT_MESSAGE,
  onRetry,
}: {
  message?: string
  onRetry?: () => void
}) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-xl bg-red-50 p-6 text-center text-red-800 ring-1 ring-red-300 dark:bg-red-950/60 dark:text-red-100 dark:ring-red-500/40"
    >
      <p>{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-amber-400 px-6 py-2 font-semibold text-slate-900 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
        >
          Спробувати ще раз
        </button>
      )}
    </div>
  )
}
