type Props<T extends string> = {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** Pill toggle, as in Otto's Jobs / Work and 7 / 30 / 90 days. Used for Table / Board, List / Calendar. */
export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <div className="inline-flex rounded-lg bg-white p-0.5 shadow-sm ring-1 ring-line">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition ${
            o.value === value ? 'bg-ink text-white' : 'text-ink/70 hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
