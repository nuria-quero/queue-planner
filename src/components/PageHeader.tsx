type Props = { title: string; accent?: string; subtitle?: string }

/** Otto-style two-tone title: black word, grey word, small grey line underneath. */
export default function PageHeader({ title, accent, subtitle }: Props) {
  return (
    <header className="mb-6">
      <h1 className="text-[28px] font-semibold tracking-tight">
        {title}
        {accent && <span className="text-muted/70"> {accent}</span>}
      </h1>
      {subtitle && <p className="mt-1 text-[13px] text-muted">{subtitle}</p>}
    </header>
  )
}
