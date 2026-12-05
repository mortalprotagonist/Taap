// Pure rules for the task form and for notifications, kept apart so they can be tested.
import type { Task, TaskInput } from '../types'
import { addDays, formatShort, fromKey } from './dates'

/** Cleans a task before saving. */
export function cleanTask(input: TaskInput, projectIds: string[]): TaskInput {
  return {
    ...input,
    title: input.title.trim(),
    notes: input.notes.trim(),
    // The project may have been deleted on another device while the form was open.
    projectId: input.projectId && projectIds.includes(input.projectId) ? input.projectId : null,
    // A time means nothing without a day.
    dueTime: input.dueDate ? input.dueTime : null,
  }
}

/** Tells the user which view a newly added task is in, so it never seems to vanish. */
export function whereToFind(t: TaskInput, today: string): string {
  if (t.status === 'done') return 'Task added. It is under All, in completed.'
  if (t.dueDate && t.dueDate < today) return 'Task added. It shows as overdue under Today.'
  if (t.dueDate === today || t.status === 'in_progress') return 'Task added to Today.'
  if (!t.dueDate) return 'Task added without a date. Find it under All.'
  const view = t.dueDate <= addDays(today, 7) ? 'Upcoming' : 'All and the Calendar'
  return `Task added for ${formatShort(t.dueDate)}. Find it under ${view}.`
}

export interface Alert {
  /** Unique per task, day and time, so each alert is sent once. */
  key: string
  title: string
  body: string
}

const LEAD_MINUTES = 15
const LATE_MINUTES = 60

/**
 * Alerts that should be showing at `now`: a once-a-day summary, and one for each
 * timed task from 15 minutes before it is due until an hour after.
 */
export function dueAlerts(tasks: Task[], now: Date, today: string): Alert[] {
  const open = tasks.filter((t) => t.status !== 'done')
  const alerts: Alert[] = []

  const count = (test: (d: string) => boolean) => open.filter((t) => t.dueDate && test(t.dueDate)).length
  const parts = [
    [count((d) => d === today), 'due today'],
    [count((d) => d < today), 'overdue'],
    [count((d) => d === addDays(today, 1)), 'due tomorrow'],
  ].filter(([n]) => n)
  if (parts.length) {
    alerts.push({ key: `${today}:summary`, title: 'Your tasks', body: parts.map((p) => p.join(' ')).join(', ') })
  }

  for (const t of open) {
    if (!t.dueDate || !t.dueTime) continue
    const due = fromKey(t.dueDate)
    const [h, m] = t.dueTime.split(':').map(Number)
    due.setHours(h, m)
    const minutes = (due.getTime() - now.getTime()) / 60000
    if (minutes <= LEAD_MINUTES && minutes > -LATE_MINUTES) {
      alerts.push({
        key: `${t.dueDate}:${t.dueTime}:${t.id}`,
        title: t.title,
        body: minutes > 0 ? `Due at ${t.dueTime}` : `Was due at ${t.dueTime}`,
      })
    }
  }
  return alerts
}
