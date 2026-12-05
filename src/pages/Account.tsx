import { startTransition, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Avatar, ErrorNote, Heading } from '../components/UI'
import { api, describe } from '../lib/api'
import type { Reader } from '../lib/api'
import { useAccount } from '../lib/state'

type Mode = 'login' | 'signup' | 'forgot' | 'reset'
const headings: Record<Mode, string> = { login: 'Welcome back', signup: 'Join Ankahe', forgot: 'Recover your account', reset: 'Choose a new password' }

export function AccountForm({ mode }: { mode: Mode }) {
  const { user, setUser } = useAccount()
  const locate = useLocation()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const next = typeof locate.state?.from === 'string' && /^\/(?!\/)/.test(locate.state.from) ? locate.state.from : '/'
  const resetToken = locate.hash.slice(1)
  if (user && (mode === 'login' || mode === 'signup')) return <Navigate to={next} replace />
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values = Object.fromEntries(data)
    if (mode === 'signup') values.acceptTerms = JSON.stringify(data.has('acceptTerms'))
    setError('')
    setMessage('')
    setBusy(true)
    try {
      if (mode === 'forgot') {
        const result = await api<{ message: string }>('/auth/forgot', { method: 'POST', body: JSON.stringify(values) })
        setMessage(result.message)
      } else if (mode === 'reset') {
        await api('/auth/reset', { method: 'POST', body: JSON.stringify({ ...values, token: resetToken }) })
        setUser(null)
        navigate('/login', { replace: true, state: { recovered: true } })
      } else {
        const result = await api<{ user: Reader }>(mode === 'signup' ? '/auth/register' : '/auth/login', {
          method: 'POST', body: JSON.stringify({ ...values, ...(mode === 'signup' ? { acceptTerms: data.has('acceptTerms') } : {}) }),
        })
        setUser(result.user)
      }
    } catch (err) { setError(describe(err)) }
    finally { setBusy(false) }
  }
  return <><Heading title={headings[mode]} /><form className="panel form-stack" onSubmit={submit}>
    {mode === 'signup' && <>
      <label>Display name<input name="displayName" autoComplete="name" maxLength={60} required /></label>
      <label>Username<input name="username" autoComplete="username" pattern="[a-zA-Z0-9_]{3,24}" minLength={3} maxLength={24} required /></label>
    </>}
    {mode !== 'reset' && <label>Email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>}
    {mode !== 'forgot' && <label>Password<input type="password" name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'login' ? 1 : 10} maxLength={72} required /></label>}
    {mode === 'signup' && <label className="checkbox-label"><input type="checkbox" name="acceptTerms" required /><span>I agree to the <Link to="/policies/terms">Terms</Link> and <Link to="/policies/guidelines">Community Guidelines</Link>.</span></label>}
    {(message || locate.state?.recovered) && <p role="status">{message || 'Your password was updated. Sign in with the new password.'}</p>}
    <ErrorNote message={error} />
    <button className="primary-button" disabled={busy || (mode === 'reset' && !resetToken)}>{({ login: 'Sign in', signup: 'Create account', forgot: 'Send recovery link', reset: 'Update password' })[mode]}</button>
    {mode === 'login' ? <div className="inline-actions"><Link to="/signup" state={{ from: next }}>Create account</Link><Link to="/forgot">Forgot password?</Link></div> :
      <Link to="/login" state={{ from: next }}>Back to sign in</Link>}
  </form></>
}

async function prepareAvatar(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5_000_000) throw new Error('Choose a PNG, JPEG, or WebP image under 5 MB.')
  const bitmap = await createImageBitmap(file)
  try {
    if (bitmap.width * bitmap.height > 24_000_000) throw new Error('Choose an image smaller than 24 megapixels.')
    const size = Math.min(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 192
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Image resizing is unavailable in this browser.')
    context.drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, 192, 192)
    const result = canvas.toDataURL('image/webp', .84)
    if (!result.startsWith('data:image/webp;')) throw new Error('This browser cannot prepare WebP profile images.')
    return result
  } finally { bitmap.close() }
}

export function Settings() {
  const { user, setUser } = useAccount()
  const navigate = useNavigate()
  const [avatar, setAvatar] = useState(user?.avatar ?? '')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState('')
  if (!user) return null

  async function image(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    try { setError(''); setAvatar(await prepareAvatar(file)) }
    catch (err) { setError(describe(err)) }
  }
  async function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setSaved(false)
    setError('')
    try {
      const response = await api<{ user: Reader }>('/account', { method: 'PATCH', body: JSON.stringify({ ...fields, avatar }) })
      setUser(response.user)
      setSaved(true)
    } catch (err) { setError(describe(err)) }
    finally { setBusy(false) }
  }
  async function exit(remove: boolean) {
    setBusy(true)
    setError('')
    try {
      if (remove) await api('/account', { method: 'DELETE', body: JSON.stringify({ confirmation: confirm }) })
      else await api('/auth/logout', { method: 'POST' })
      startTransition(() => {
        navigate('/', { replace: true })
        setUser(null)
      })
    } catch (err) { setError(describe(err)) }
    finally { setBusy(false) }
  }

  return <><Heading title="Account settings" />
    <ErrorNote message={error} />
    <form className="panel form-stack" onSubmit={update}>
      <Avatar src={avatar} size={74} />
      <label>Profile picture<input type="file" accept="image/png,image/jpeg,image/webp" onChange={image} /></label>
      {avatar && <button type="button" className="text-button" onClick={() => setAvatar('')}>Remove picture</button>}
      <label>Display name<input name="displayName" maxLength={60} defaultValue={user.displayName} required /></label>
      <label>Biography<textarea name="biography" maxLength={280} rows={4} defaultValue={user.biography} /></label>
      <button className="primary-button" disabled={busy}>Save profile</button>
      {saved && <p role="status">Profile updated.</p>}
    </form>
    <div className="panel form-stack">
      {user.role === 'moderator' && <Link to="/moderation">Review content reports</Link>}
      <button className="secondary-button" disabled={busy} onClick={() => void exit(false)}>Sign out</button>
      <details><summary>Delete account</summary><p>Your profile, poems, and activity will be removed. Enter DELETE to confirm.</p>
        <label>Confirmation<input value={confirm} onChange={(event) => setConfirm(event.target.value)} /></label>
        <button className="secondary-button" disabled={busy || confirm !== 'DELETE'} onClick={() => void exit(true)}>Delete account permanently</button>
      </details>
    </div>
  </>
}
