import { AlertCircle, BookOpen } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function Heading({ title, subtitle, eyebrow }: { title: string; subtitle?: string; eyebrow?: string }) {
  return <header className="reading-header page-heading"><div>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h1>{title}</h1>{subtitle && <p>{subtitle}</p>}
  </div></header>
}
export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <section className="empty-state"><h2>{title}</h2>{children}</section>
}
export function ErrorNote({ message }: { message?: string }) {
  return message ? <div className="error-note" role="alert"><AlertCircle size={17} aria-hidden="true" />{message}</div> : null
}
export function Avatar({ src, size = 42 }: { src?: string; size?: number }) {
  if (src) return <img src={src} className="avatar" alt="" width={size} height={size} style={{ width: size, height: size }} />
  return <span className="avatar avatar-editorial" aria-hidden="true" style={{ width: size, height: size }}><BookOpen size={Math.round(size * .44)} strokeWidth={1.5} /></span>
}
export function SignInLink({ from, children = 'Sign in' }: { from: string; children?: ReactNode }) {
  return <Link className="primary-button" to="/login" state={{ from }}>{children}</Link>
}
