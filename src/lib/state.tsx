import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api, describe } from './api'
import type { Reader } from './api'

type Account = { user: Reader | null; pending: boolean; connected: boolean; setUser: (user: Reader | null) => void }
const AccountContext = createContext<Account>({ user: null, pending: true, connected: false, setUser: () => undefined })
export const useAccount = () => useContext(AccountContext)

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Reader | null>(null)
  const [pending, setPending] = useState(true)
  const [connected, setConnected] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    api<{ user: Reader | null }>('/auth/me', { signal: controller.signal })
      .then((result) => { setUser(result.user); setConnected(true) })
      .catch(() => undefined)
      .finally(() => { if (!controller.signal.aborted) setPending(false) })
    return () => controller.abort()
  }, [])
  return <AccountContext.Provider value={{ user, pending, connected: connected || Boolean(user), setUser }}>{children}</AccountContext.Provider>
}

export function RequireAccount({ children }: { children: ReactNode }) {
  const { user, pending } = useAccount()
  const location = useLocation()
  if (pending) return <p role="status">Opening your account…</p>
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
