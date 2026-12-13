export function ErrorMessage() {
  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-xl bg-red-950/60 p-6 text-center text-red-100 ring-1 ring-red-500/40"
    >
      Не вдалося завантажити серіали. Перевірте підключення до інтернету та оновіть сторінку.
    </div>
  )
}
