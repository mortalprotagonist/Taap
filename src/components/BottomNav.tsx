import { Bell, CalendarDays, House, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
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
  const { tasks } = useData()
  const r = reminders(tasks, todayKey())
  const urgent = r.overdue.length + r.today.length > 0

  return (
    <nav className="bottom-nav">
      {items.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} end aria-label={label} title={label}>
          <Icon size={22} />
          {to === '/notifications' && urgent && <span className="badge" />}
        </NavLink>
      ))}
    </nav>
  )
}
