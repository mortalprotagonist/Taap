import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addMonths, fromKey, monthGrid, todayKey, weekdayShort } from '../lib/dates'
import { sortTasks } from '../lib/tasks'
import type { Task } from '../types'

/** Full month view, shown on wide screens in place of the week strip. */
export default function MonthGrid({ tasks, day, onSelect }: {
  tasks: Task[]
  day: string
  onSelect(day: string): void
}) {
  const days = monthGrid(day)
  const month = day.slice(0, 7)
  const today = todayKey()

  return (
    <div className="month-grid">
      <div className="month-nav">
        <button className="link" onClick={() => onSelect(addMonths(day, -1))}><ChevronLeft size={16} />Prev month</button>
        {day !== today && <button className="link" onClick={() => onSelect(today)}>Today</button>}
        <button className="link" onClick={() => onSelect(addMonths(day, 1))}>Next month<ChevronRight size={16} /></button>
      </div>
      <div className="month-days">
        {days.slice(0, 7).map((key) => <span key={key} className="weekday">{weekdayShort(key)}</span>)}
        {days.map((key) => {
          const due = sortTasks(tasks.filter((t) => t.dueDate === key))
          const classes = [key.startsWith(month) ? '' : 'outside', key === today ? 'today' : ''].join(' ')
          return (
            <button key={key} className={classes} aria-pressed={key === day} onClick={() => onSelect(key)}
              aria-label={`${key}, ${due.length} tasks`}>
              <b>{fromKey(key).getDate()}</b>
              {due.slice(0, 2).map((t) => <span key={t.id} className={t.status === 'done' ? 'done' : ''}>{t.title}</span>)}
              {due.length > 2 && <small>+{due.length - 2} more</small>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
