import { useState } from 'react'
import { MailCheck } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Field'
import { sendMagicLink } from './session'

export default function Login() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setState('sending')
    const { error } = await sendMagicLink(email)
    if (error) {
      setState('error')
      // Supabase says "Signups not allowed for otp" for unknown emails; keep it plain.
      setMessage(/signup|not allowed|not found/i.test(error.message) ? "That email can't sign in here." : error.message)
    } else {
      setState('sent')
    }
  }

  return (
    <div className="grid min-h-full place-items-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-center gap-2">
          <div className="grid size-7 place-items-center rounded-md bg-ink text-[12px] font-bold text-white">Q</div>
          <span className="text-lg font-semibold tracking-tight">queue</span>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-line">
          {state === 'sent' ? (
            <div className="text-center">
              <MailCheck className="mx-auto mb-3 size-6 text-ink/70" strokeWidth={1.75} />
              <p className="text-[14px] font-medium">Check your email</p>
              <p className="mt-1 text-[13px] text-muted">
                A sign-in link is on its way to {email.trim()}. Open it in this browser.
              </p>
              <button
                type="button"
                onClick={() => setState('idle')}
                className="mt-4 text-[12px] text-muted underline underline-offset-2 hover:text-ink"
              >
                Use a different email
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-3">
              <div>
                <h1 className="text-[15px] font-semibold">Sign in</h1>
                <p className="mt-0.5 text-[13px] text-muted">We'll email you a link. No password.</p>
              </div>
              <Input
                type="email"
                autoComplete="email"
                autoFocus
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email"
              />
              <Button type="submit" disabled={state === 'sending' || !email.trim()}>
                {state === 'sending' ? 'Sending…' : 'Email me a link'}
              </Button>
              {state === 'error' && <p className="text-[12px] text-muted">{message}</p>}
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
