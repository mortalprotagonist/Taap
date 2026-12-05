import { Download, LogOut, Pencil } from 'lucide-react'
import { useAuth } from '../data/AuthContext'
import { useData } from '../data/DataContext'
import { isFirebaseConfigured } from '../lib/firebase'
import { useInstall } from '../lib/pwa'

export default function Profile() {
  const { user, rename, logOut } = useAuth()
  const { tasks, projects } = useData()
  const { installed, isIos, install } = useInstall()
  const done = tasks.filter((t) => t.status === 'done').length

  function editName() {
    const name = prompt('Your name', user!.name)?.trim()
    if (name) void rename(name.slice(0, 60))
  }

  return (
    <>
      <h1 className="page-title">Profile</h1>
      <div className="panel profile">
        <div className="avatar">{user!.name[0]?.toUpperCase()}</div>
        <div>
          <strong>{user!.name}</strong>
          <span className="muted">{user!.email || 'Demo user'}</span>
        </div>
        <button className="icon-btn" aria-label="Edit name" onClick={editName}><Pencil size={18} /></button>
      </div>

      <div className="stats">
        <div className="panel"><b>{tasks.length - done}</b><span>Open</span></div>
        <div className="panel"><b>{done}</b><span>Done</span></div>
        <div className="panel"><b>{projects.length}</b><span>Projects</span></div>
      </div>

      <div className="panel">
        <h2>Install app</h2>
        {installed ? (
          <p className="muted">Installed. You are using the app version.</p>
        ) : install ? (
          <button className="btn primary block" onClick={() => void install()}><Download size={16} />Install on this device</button>
        ) : isIos ? (
          <p className="muted">In Safari, tap Share, then “Add to Home Screen”.</p>
        ) : (
          <p className="muted">Open your browser menu and choose “Install app” or “Add to Home screen”.</p>
        )}
      </div>

      <div className="panel">
        <h2>Storage</h2>
        <p className="muted">
          {isFirebaseConfigured ? 'Synced with Firebase, with an offline copy on this device.' : 'Demo mode: this browser only.'}
        </p>
      </div>

      {isFirebaseConfigured && (
        <button className="btn danger block" onClick={() => void logOut()}><LogOut size={16} />Sign out</button>
      )}
    </>
  )
}
