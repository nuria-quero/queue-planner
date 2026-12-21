type Option<T extends string> = { value: T; label: string }

type Props<T extends string> = {
  label: string
  options: readonly Option<T>[]
  value: T | 'all'
  onChange: (value: T | 'all') => void
  /** What the first pill is called (default "All"). */
  allLabel?: string
}

/** Otto-style filter row: "All" plus one rounded pill per option, black when active. */
export function FilterPills<T extends string>({ label, options, value, onChange, allLabel = 'All' }: Props<T>) {
  const all: Option<T | 'all'>[] = [{ value: 'all', label: allLabel }, ...options]
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 w-16 text-[11px] text-muted">{label}</span>
      {all.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-2.5 py-1 text-[12px] font-medium transition ${
            o.value === value
              ? 'bg-ink text-white'
              : 'bg-white text-ink/70 shadow-sm ring-1 ring-line hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
