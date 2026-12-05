import { Bell, CalendarDays, House, UserRound } from 'lucide-react'
import { Link, NavLink, useSearchParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { todayKey } from '../lib/dates'
import { reminders } from '../lib/tasks'

const items = [
  { to: '/', label: 'Home', Icon: House },
  { to: '/calendar', label: 'Calendar', Icon: CalendarDays },
  { to: '/notifications', label: 'Reminders', Icon: Bell },
  { to: '/profile', label: 'Profile', Icon: UserRound },
]

export default function BottomNav() {
  const { tasks, projects } = useData()
  const [params] = useSearchParams()
  const r = reminders(tasks, todayKey())
  const urgent = r.overdue.length + r.today.length > 0

  return (
    <nav className="bottom-nav">
      <div className="brand wide-only">
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width={36} height={36} />Taap
      </div>
      {items.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} end aria-label={label} title={label}>
          <Icon size={22} />
          <span className="nav-label wide-only">{label}</span>
          {to === '/notifications' && urgent && <span className="badge" />}
        </NavLink>
      ))}
      {projects.length > 0 && (
        <div className="side-projects wide-only">
          <p>Projects</p>
          {projects.map((pr) => (
            <Link key={pr.id} to={`/?project=${pr.id}`} className={params.get('project') === pr.id ? 'current' : ''}>
              {pr.name}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}
