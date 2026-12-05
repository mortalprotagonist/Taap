import { useState, type FormEvent } from 'react'
import { CalendarDays, CheckCircle2, RefreshCw } from 'lucide-react'
import { useAuth } from '../data/AuthContext'

const messages: Record<string, string> = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/email-already-in-use': 'That email already has an account. Sign in instead.',
  'auth/weak-password': 'Use at least 6 characters.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/popup-closed-by-user': 'Sign-in window closed before finishing.',
  'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups and retry.',
  'auth/unauthorized-domain': 'Add this domain in Firebase > Authentication > Settings > Authorized domains.',
  'auth/operation-not-allowed': 'Enable this sign-in method in Firebase > Authentication.',
  'auth/network-request-failed': 'No network connection.',
}

export default function Login() {
  const { signInGoogle, signInEmail, signUpEmail, resetPassword } = useAuth()
  const [signUp, setSignUp] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  async function attempt(action: () => Promise<void>) {
    setNote('')
    setBusy(true)
    try {
      await action()
    } catch (e) {
      const code = (e as { code?: string }).code ?? ''
      setNote(messages[code] ?? `Could not sign in (${code || 'unknown error'}).`)
    } finally {
      setBusy(false)
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    void attempt(() => (signUp ? signUpEmail(name.trim(), email, password) : signInEmail(email, password)))
  }

  return (
    <div className="login">
      <aside className="auth-brand">
        <p className="auth-name">Taap</p>
        <p className="auth-tagline">Know what to do today, and what is coming next.</p>
        <ul>
          <li><CheckCircle2 size={20} aria-hidden="true" />Today, Upcoming and All views</li>
          <li><CalendarDays size={20} aria-hidden="true" />Your tasks on a calendar</li>
          <li><RefreshCw size={20} aria-hidden="true" />The same tasks on your phone and computer</li>
        </ul>
      </aside>
      <div className="auth-card">
        <img className="logo" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width={68} height={68} />
        <h1>Taap</h1>
        <p className="muted">{signUp ? 'Create your account.' : 'Sign in to see your tasks.'}</p>
        <form onSubmit={submit}>
          {signUp && (
            <label>Name<input required maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
          )}
          <label>Email<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>
            Password
            <input required type="password" minLength={6} autoComplete={signUp ? 'new-password' : 'current-password'}
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {note && <p className="note" role="alert">{note}</p>}
          <button className="btn primary block" disabled={busy}>{signUp ? 'Create account' : 'Sign in'}</button>
        </form>
        <button className="btn block" disabled={busy} onClick={() => void attempt(signInGoogle)}>Continue with Google</button>
        <button className="link" onClick={() => { setSignUp(!signUp); setNote('') }}>
          {signUp ? 'I already have an account' : 'Create an account'}
        </button>
        {!signUp && (
          <button className="link" onClick={() => {
            if (!email) return setNote('Type your email first.')
            void attempt(async () => {
              await resetPassword(email)
              setNote('If that account exists, a reset email is on its way.')
            })
          }}>Forgot password?</button>
        )}
      </div>
    </div>
  )
}
