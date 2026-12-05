import { BookMarked, Feather, House, Landmark, Search, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAccount } from '../lib/state'

type Destination = { label: string; icon: LucideIcon; path: string }

function NavItem({ item }: { item: Destination }) {
  const Icon = item.icon
  return <NavLink to={item.path} end={item.path === '/'} className="nav-link">
    <Icon size={19} strokeWidth={1.65} aria-hidden="true" /><span>{item.label}</span>
  </NavLink>
}

export function Shell({ children, rail }: { children: ReactNode; rail: ReactNode }) {
  const { user } = useAccount()
  const home = { label: 'Home', icon: House, path: '/' }
  const explore = { label: 'Explore', icon: Search, path: '/explore' }
  const virasat = { label: 'Virasat', icon: Landmark, path: '/virasat' }
  const library = { label: 'Library', icon: BookMarked, path: '/library' }
  const profile = { label: 'Profile', icon: UserRound, path: user ? '/writers/' + user.username : '/login' }
  const write = { label: 'Write', icon: Feather, path: '/write' }
  const art = import.meta.env.BASE_URL + 'art/'
  const mark = art + 'wordmark.webp'

  return (
    <div className="shell">
      <svg className="wordmark-filter" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id="wordmark-on-burgundy" colorInterpolationFilters="sRGB">
            {/* Use the darkness of the original ink as opacity, leaving the paper transparent. */}
            <feColorMatrix type="matrix" values="
              0 0 0 0 .97
              0 0 0 0 .92
              0 0 0 0 .83
              -.50 -1.60 -.20 2.02 0
            " />
          </filter>
        </defs>
      </svg>
      <a className="skip-link" href="#reading-room">Skip to content</a>
      <aside className="sidebar">
        <Link className="brand" to="/" aria-label="Ankahe home">
          <img className="nav-wordmark" src={mark} alt="" width="138" height="99" /><span>ANKAHE</span>
        </Link>
        <nav aria-label="Main navigation">
          {[home, explore, virasat, library, profile].map((item) => <NavItem key={item.label} item={item} />)}
        </nav>
        <Link className="write-button" to={write.path}><Feather size={17} strokeWidth={1.7} aria-hidden="true" /> Write</Link>
        <div className="sidebar-note"><span aria-hidden="true" className="diamond" />Read. Feel. Write. Share.</div>
      </aside>

      <header className="mobile-header">
        <Link to="/" aria-label="Ankahe home"><img className="nav-wordmark" src={mark} alt="" width="70" height="50" /></Link>
        <NavLink className="mobile-heritage" to={virasat.path} aria-label={virasat.label}>
          <img src={art + 'virasat-small.webp'} width="90" height="60" alt="" />
        </NavLink>
      </header>

      <div className="reading-layout">
        <main id="reading-room" tabIndex={-1}>{children}</main>
        {rail}
      </div>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {[home, explore, write, library, profile].map((item) => <NavItem key={item.label} item={item} />)}
      </nav>
    </div>
  )
}
