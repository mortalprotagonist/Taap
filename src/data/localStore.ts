// Demo mode backend: same behaviour as Firestore, saved in this browser only.
import { addDays, todayKey } from '../lib/dates'
import type { Project, Task } from '../types'
import type { Store } from './store'

interface Data {
  tasks: Task[]
  projects: Project[]
}

const KEY = 'taap-demo-v1'

function seed(): Data {
  const today = todayKey()
  const now = Date.now()
  const projects: Project[] = [
    { id: 'p1', number: 24, name: 'UI/UX Designing', dueDate: addDays(today, 12), createdAt: now },
    { id: 'p2', number: 25, name: 'Front-End Development', dueDate: addDays(today, 30), createdAt: now + 1 },
  ]
  const t = (id: string, title: string, notes: string, projectId: string, icon: string,
    status: Task['status'], offset: number): Task => ({
    id, title, notes, projectId, icon, status, priority: 'medium',
    dueDate: addDays(today, offset), dueTime: null, createdAt: now, updatedAt: now,
  })
  return {
    projects,
    tasks: [
      t('t1', 'Design Changes', 'Project - Medical Mobile App', 'p1', 'coffee', 'in_progress', 0),
      t('t2', 'Sprint Design', 'UK - Design Team', 'p1', 'copy', 'todo', 0),
      t('t3', 'Front-End Follow Up', 'Login Process', 'p2', 'code', 'todo', 0),
      t('t4', 'Wireframe review', 'Client feedback round', 'p1', 'book', 'done', -1),
    ],
  }
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Data
  } catch {
    // Unreadable or blocked storage: start from the sample data.
  }
  return seed()
}

export function localStore(): Store {
  let data = load()
  const listeners = new Set<() => void>()

  const commit = async (next: Data) => {
    data = next
    listeners.forEach((l) => l())
    localStorage.setItem(KEY, JSON.stringify(data))
  }
  const subscribe = (emit: () => void) => {
    listeners.add(emit)
    emit()
    return () => void listeners.delete(emit)
  }
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

  return {
    subscribeTasks: (onData) => subscribe(() => onData(data.tasks)),
    subscribeProjects: (onData) => subscribe(() => onData(data.projects)),
    addTask: (input) => {
      const now = Date.now()
      return commit({ ...data, tasks: [...data.tasks, { ...input, id: id(), createdAt: now, updatedAt: now }] })
    },
    updateTask: (taskId, patch) =>
      commit({
        ...data,
        tasks: data.tasks.map((t) => (t.id === taskId ? { ...t, ...patch, updatedAt: Date.now() } : t)),
      }),
    deleteTask: (taskId) => commit({ ...data, tasks: data.tasks.filter((t) => t.id !== taskId) }),
    addProject: (input, number) =>
      commit({ ...data, projects: [...data.projects, { ...input, number, id: id(), createdAt: Date.now() }] }),
    updateProject: (projectId, patch) =>
      commit({ ...data, projects: data.projects.map((p) => (p.id === projectId ? { ...p, ...patch } : p)) }),
    deleteProject: (projectId) =>
      commit({
        projects: data.projects.filter((p) => p.id !== projectId),
        tasks: data.tasks.map((t) => (t.projectId === projectId ? { ...t, projectId: null } : t)),
      }),
  }
}
