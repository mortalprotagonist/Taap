import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import { EditorProvider } from './components/Editor'
import { useAuth } from './data/AuthContext'
import { DataProvider, useData } from './data/DataContext'
import { isFirebaseConfigured } from './lib/firebase'
import { useClock, useReminderAlerts } from './lib/notify'
import { useOnline } from './lib/pwa'
import Calendar from './pages/Calendar'
import Help from './pages/Help'
import Home from './pages/Home'
import Login from './pages/Login'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import Search from './pages/Search'

export default function App() {
  const { user, loading } = useAuth()

  if (loading) return <div className="app auth"><div className="spinner" aria-label="Loading" /></div>
  if (!user) return <div className="app auth"><Login /></div>

  // key: switching accounts must not show the previous user's tasks.
  return (
    <DataProvider key={user.uid} uid={user.uid}>
      <Shell />
    </DataProvider>
  )
}

function Shell() {
  const { tasks, ready, error, clearError } = useData()
  useReminderAlerts(tasks, ready)
  useClock()
  const online = useOnline()
  const { pathname } = useLocation()
  const [demoNote, setDemoNote] = useState(!isFirebaseConfigured)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app">
      <EditorProvider>
        {demoNote && (
          <button className="banner" onClick={() => setDemoNote(false)}>
            Demo mode: saved on this device only. Add Firebase keys to sync. ✕
          </button>
        )}
        {!online && <div className="banner">You are offline. Changes will sync later.</div>}
        {error && (
          <button className="banner error" role="alert" onClick={clearError}>
            {error} ✕
          </button>
        )}
        <main>
          {ready ? (
            <div key={pathname} className="page">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/search" element={<Search />} />
              <Route path="/help" element={<Help />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </div>
          ) : (
            !error && <div className="spinner" aria-label="Loading" />
          )}
        </main>
        <BottomNav />
      </EditorProvider>
    </div>
  )
}
