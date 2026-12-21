import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Home from './pages/Home'
import Letters from './pages/Letters'
import LetterPage from './pages/LetterPage'
import Ideas from './pages/Ideas'
import Videos from './pages/Videos'
import VideoPage from './pages/VideoPage'
import Posts from './pages/Posts'
import PostPage from './pages/PostPage'
import Plan from './pages/Plan'
import Strategy from './pages/Strategy'
import Talks from './pages/Talks'
import TalkPage from './pages/TalkPage'
import Kit from './pages/Kit'
import Login from './auth/Login'
import SetupNeeded from './auth/SetupNeeded'
import { session } from './auth/session'
import { supabaseConfigured } from './lib/supabase'

export default function App() {
  const current = session.use()

  if (!supabaseConfigured) return <SetupNeeded />
  if (current === undefined) return null // checking for a saved session: a blink, no flash of the login form
  if (current === null) return <Login />

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="letters" element={<Letters />} />
        <Route path="letters/:id" element={<LetterPage />} />
        <Route path="ideas" element={<Ideas />} />
        <Route path="videos" element={<Videos />} />
        <Route path="videos/:id" element={<VideoPage />} />
        <Route path="posts" element={<Posts />} />
        <Route path="posts/:id" element={<PostPage />} />
        <Route path="plan" element={<Plan />} />
        <Route path="talks" element={<Talks />} />
        <Route path="talks/:id" element={<TalkPage />} />
        <Route path="strategy" element={<Strategy />} />
        <Route path="kit" element={<Kit />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
