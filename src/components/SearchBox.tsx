export function SearchBox({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="mb-8 flex max-w-xl flex-col gap-2">
      <label htmlFor="show-search" className="text-sm font-medium text-slate-300">
        Пошук за назвою
      </label>
      <input
        id="show-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Наприклад, Breaking Bad"
        autoComplete="off"
        className="rounded-lg bg-slate-800 px-4 py-3 text-slate-100 ring-1 ring-white/10 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      />
    </div>
  )
}
