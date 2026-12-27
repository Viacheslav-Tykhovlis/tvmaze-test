export function SearchBox({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="mb-8 flex max-w-xl flex-col gap-2">
      <label htmlFor="show-search" className="text-sm font-medium text-slate-600 dark:text-slate-300">
        Пошук за назвою
      </label>
      <input
        id="show-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Наприклад, Breaking Bad"
        autoComplete="off"
        className="rounded-lg bg-white px-4 py-3 text-slate-900 ring-1 ring-slate-200 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100 dark:ring-white/10 dark:placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      />
    </div>
  )
}
