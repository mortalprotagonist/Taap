import { ChevronRight, CircleHelp, Download, LogOut, Pencil } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../data/AuthContext'
import { useData } from '../data/DataContext'
import { isFirebaseConfigured } from '../lib/firebase'
import { alertsSupported, useAlertSetting } from '../lib/notify'
import { useInstall } from '../lib/pwa'

export default function Profile() {
  const { user, rename, logOut } = useAuth()
  const { tasks, projects } = useData()
  const { installed, isIos, install } = useInstall()
  const alerts = useAlertSetting()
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

      <Link className="panel help-link" to="/help">
        <CircleHelp size={20} /><span>How to use Taap</span><ChevronRight size={18} />
      </Link>

      <div className="panel">
        <h2>Notifications</h2>
        {!alertsSupported() ? (
          <p className="muted">Not available in this browser. On iPhone, install Taap to the Home Screen first.</p>
        ) : alerts.blocked ? (
          <p className="muted">Blocked. Allow notifications for this site in your browser settings.</p>
        ) : (
          <>
            <p className="muted">A daily summary, and a reminder 15 minutes before timed tasks. Works only while Taap is running.</p>
            <button className={`btn block${alerts.on ? '' : ' primary'}`} onClick={() => void alerts.toggle()}>
              {alerts.on ? 'Turn off' : 'Turn on'}
            </button>
          </>
        )}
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
