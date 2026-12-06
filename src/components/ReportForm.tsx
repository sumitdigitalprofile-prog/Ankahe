import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ErrorNote } from './UI'
import { api, describe } from '../lib/api'
import { useAccount } from '../lib/state'

export function ReportForm({ target, type }: { target: string; type: 'post' | 'comment' | 'user' }) {
  const { user } = useAccount()
  const navigate = useNavigate()
  const location = useLocation()
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reason, setReason] = useState('copyright')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user) return navigate('/login', { state: { from: location.pathname } })
    const detail = new FormData(event.currentTarget).get('detail')
    setBusy(true)
    setError('')
    try {
      await api('/reports', { method: 'POST', body: JSON.stringify({ reason, detail, target, type }) })
      setStatus('Report sent for review.')
    } catch (err) { setError(describe(err)) }
    finally { setBusy(false) }
  }
  return <details className="report-form">
    <summary>Report {type === 'post' ? 'poem' : type === 'user' ? 'profile' : 'comment'}</summary>
    {!user ? <Link to="/login" state={{ from: location.pathname }}>Sign in to submit a report</Link> : status ? <p role="status">{status}</p> :
      <form className="form-stack" onSubmit={submit}>
        <label>Reason<select value={reason} onChange={(event) => setReason(event.target.value)}>
          <option value="copyright">Copyright</option><option value="abuse">Abuse or harassment</option><option value="spam">Spam</option><option value="other">Other</option>
        </select></label>
        <label>Details<textarea name="detail" rows={3} maxLength={1000} required={reason === 'copyright'} /></label>
        <ErrorNote message={error} /><button className="secondary-button" disabled={busy}>Submit report</button>
      </form>}
  </details>
}
