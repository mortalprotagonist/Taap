import type { Task } from '../types'
import { addDays } from './dates'

const statusRank = { in_progress: 0, todo: 1, done: 2 } as const
const priorityRank = { high: 0, medium: 1, low: 2 } as const

/** In progress first, then earliest due, then priority, then newest. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (a, b) =>
      statusRank[a.status] - statusRank[b.status] ||
      (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') ||
      (a.dueTime ?? '99').localeCompare(b.dueTime ?? '99') ||
      priorityRank[a.priority] - priorityRank[b.priority] ||
      b.createdAt - a.createdAt,
  )
}

export function reminders(tasks: Task[], today: string) {
  const open = sortTasks(tasks.filter((t) => t.status !== 'done' && t.dueDate))
  const weekEnd = addDays(today, 7)
  return {
    overdue: open.filter((t) => t.dueDate! < today),
    today: open.filter((t) => t.dueDate === today),
    upcoming: open.filter((t) => t.dueDate! > today && t.dueDate! <= weekEnd),
  }
}

export function matches(task: Task, projectName: string, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [task.title, task.notes, projectName].some((s) => s.toLowerCase().includes(q))
}
