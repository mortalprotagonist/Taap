import TaskList from '../components/TaskList'
import { useData } from '../data/DataContext'
import { todayKey } from '../lib/dates'
import { reminders } from '../lib/tasks'

export default function Notifications() {
  const { tasks } = useData()
  const r = reminders(tasks, todayKey())
  const groups = [
    ['Overdue', r.overdue],
    ['Due today', r.today],
    ['Next 7 days', r.upcoming],
  ] as const

  return (
    <>
      <h1 className="page-title">Reminders</h1>
      {groups.every(([, list]) => !list.length) && <p className="empty">You are all caught up.</p>}
      {groups.map(([title, list]) =>
        list.length ? (
          <section key={title}>
            <h2>{title}</h2>
            <TaskList tasks={list} />
          </section>
        ) : null,
      )}
    </>
  )
}
