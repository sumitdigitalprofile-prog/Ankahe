import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api, describe } from './api'
import type { Reader } from './api'

type Account = { user: Reader | null; pending: boolean; connected: boolean; retry: () => void; setUser: (user: Reader | null) => void }
const AccountContext = createContext<Account>({ user: null, pending: true, connected: false, retry: () => undefined, setUser: () => undefined })
export const useAccount = () => useContext(AccountContext)

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Reader | null>(null)
  const [pending, setPending] = useState(true)
  const [connected, setConnected] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => {
    setPending(true)
    setAttempt((value) => value + 1)
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    api<{ user: Reader | null }>('/auth/me', { signal: controller.signal })
      .then((result) => { if (!controller.signal.aborted) { setUser(result.user); setConnected(true) } })
      .catch(() => { if (!controller.signal.aborted) setConnected(false) })
      .finally(() => { if (!controller.signal.aborted) setPending(false) })
    return () => controller.abort()
  }, [attempt])
  return <AccountContext.Provider value={{ user, pending, connected: connected || Boolean(user), retry, setUser }}>{children}</AccountContext.Provider>
}

export function RequireAccount({ children }: { children: ReactNode }) {
  const { user, pending, connected, retry } = useAccount()
  const location = useLocation()
  if (pending) return <p role="status">Opening your account…</p>
  if (!connected) return <div className="panel">
    <p role="alert">Ankahe could not connect to your account.</p>
    <button type="button" className="secondary-button" onClick={retry}>Retry connection</button>
  </div>
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  return children
}

export function useResource<T>(path: string | null) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>({ path: '' })
  const [version, setVersion] = useState(0)
  const refresh = useCallback(() => setVersion((value) => value + 1), [])
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    api<T>(path, { signal: controller.signal }).then(
      (result) => setState({ path, data: result }),
      (error: unknown) => { if (!controller.signal.aborted) setState({ path, error: describe(error) }) },
    )
    return () => controller.abort()
  }, [path, version])
  const current = state.path === path ? state : undefined
  return { data: current?.data, error: current?.error, pending: Boolean(path && !current), refresh }
}
