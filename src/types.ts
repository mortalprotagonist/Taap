export type Status = 'todo' | 'in_progress' | 'done'
export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  notes: string
  projectId: string | null
  dueDate: string | null // YYYY-MM-DD, local time
  dueTime: string | null // HH:mm
  status: Status
  priority: Priority
  icon: string
  createdAt: number
  updatedAt: number
}

export interface Project {
  id: string
  name: string
  number: number
  dueDate: string | null
  createdAt: number
}

export type TaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
export type ProjectInput = Pick<Project, 'name' | 'dueDate'>
