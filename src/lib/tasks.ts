import type { Task } from '../types'
import { addDays, formatDay } from './dates'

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

export type HomeTab = 'today' | 'upcoming' | 'all'

export interface TaskGroup {
  key: string
  title: string | null
  tasks: Task[]
}

/** Unfinished tasks for a Home tab. A task appears only once; empty groups are left out. */
export function homeGroups(tasks: Task[], today: string, tab: HomeTab): TaskGroup[] {
  const open = sortTasks(tasks.filter((t) => t.status !== 'done'))
  let groups: TaskGroup[]
  if (tab === 'all') {
    groups = [{ key: 'all', title: null, tasks: open }]
  } else if (tab === 'upcoming') {
    groups = Array.from({ length: 7 }, (_, i) => {
      const day = addDays(today, i + 1)
      return { key: day, title: formatDay(day), tasks: open.filter((t) => t.dueDate === day) }
    })
  } else {
    const overdue = (t: Task) => t.dueDate !== null && t.dueDate < today
    groups = [
      { key: 'overdue', title: 'Overdue', tasks: open.filter(overdue) },
      { key: 'active', title: 'In progress', tasks: open.filter((t) => t.status === 'in_progress' && !overdue(t)) },
      { key: 'due', title: 'Due today', tasks: open.filter((t) => t.status === 'todo' && t.dueDate === today) },
    ]
  }
  return groups.filter((g) => g.tasks.length > 0)
}

/** Finished tasks offered under a Home tab. */
export function homeCompleted(tasks: Task[], today: string, tab: HomeTab): Task[] {
  if (tab === 'upcoming') return []
  return sortTasks(tasks.filter((t) => t.status === 'done' && (tab === 'all' || t.dueDate === today)))
}

export function matches(task: Task, projectName: string, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [task.title, task.notes, projectName].some((s) => s.toLowerCase().includes(q))
}
