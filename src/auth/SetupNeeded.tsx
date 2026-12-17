/** Shown when .env is missing, instead of a blank page. */
export default function SetupNeeded() {
  return (
    <div className="grid min-h-full place-items-center px-5">
      <div className="max-w-md rounded-2xl bg-white p-6 text-[13px] shadow-sm ring-1 ring-line">
        <h1 className="text-[15px] font-semibold">Connect Supabase</h1>
        <p className="mt-2 text-ink/80">
          Copy <code className="rounded bg-stone-100 px-1">.env.example</code> to{' '}
          <code className="rounded bg-stone-100 px-1">.env</code>, fill in the project URL and anon key, then restart{' '}
          <code className="rounded bg-stone-100 px-1">npm run dev</code>.
        </p>
      </div>
    </div>
  )
}
