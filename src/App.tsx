import { BrowserRouter, Link, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { useEffect } from 'react'
import { Shell } from './components/Shell'
import { ReadingRail } from './components/ReadingRail'
import { Empty } from './components/UI'
import { AccountProvider, RequireAccount } from './lib/state'
import { topics } from './data/poetry'
import { Explore, Home } from './pages/Discovery'
import { PoetProfile, Virasat } from './pages/Virasat'
import { AccountForm, Settings } from './pages/Account'
import { Library, Profile, Moderation } from './pages/Profile'
import { PoemDetail, Write } from './pages/Poem'
import { PostcardStudio } from './pages/PostcardStudio'
import { Policies } from './pages/Policies'

function RoutedApp() {
  const location = useLocation()
  const [params] = useSearchParams()
  const topic = topics.find((item) => item === params.get('topic')) ?? null
  useEffect(() => {
    if (location.hash === '#comments') {
      requestAnimationFrame(() => document.getElementById('comments')?.scrollIntoView())
    } else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, location.search, location.hash])
  return <Shell rail={<ReadingRail activeTopic={topic} />}>
    <Routes>
      <Route index element={<Home />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/virasat" element={<Virasat />} />
      <Route path="/virasat/:slug" element={<PoetProfile />} />
      <Route path="/poems/:id" element={<PoemDetail />} />
      <Route path="/poems/:id/postcard" element={<PostcardStudio key={location.pathname} />} />
      <Route path="/poems/:id/edit" element={<RequireAccount><Write key={location.pathname} editing /></RequireAccount>} />
      <Route path="/write" element={<RequireAccount><Write /></RequireAccount>} />
      <Route path="/writers/:username" element={<Profile key={location.pathname} />} />
      <Route path="/library" element={<RequireAccount><Library /></RequireAccount>} />
      <Route path="/login" element={<AccountForm key="login" mode="login" />} />
      <Route path="/signup" element={<AccountForm key="signup" mode="signup" />} />
      <Route path="/forgot" element={<AccountForm key="forgot" mode="forgot" />} />
      <Route path="/reset" element={<AccountForm key="reset" mode="reset" />} />
      <Route path="/settings" element={<RequireAccount><Settings /></RequireAccount>} />
      <Route path="/moderation" element={<RequireAccount><Moderation /></RequireAccount>} />
      <Route path="/policies/:document" element={<Policies />} />
      <Route path="*" element={<Empty title="Page not found"><Link to="/">Return to the Reading Room</Link></Empty>} />
    </Routes>
    <footer className="site-footer"><Link to="/policies/privacy">Privacy</Link><Link to="/policies/terms">Terms</Link><Link to="/policies/guidelines">Guidelines</Link></footer>
  </Shell>
}

export function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}><AccountProvider><RoutedApp /></AccountProvider></BrowserRouter>
}
