// Add/edit sheets for tasks and projects, openable from any page.
import { createContext, useCallback, useContext, useState, type FormEvent, type ReactNode } from 'react'
import { useData } from '../data/DataContext'
import type { Priority, Project, Status, Task, TaskInput } from '../types'
import { iconLabels, taskIcons } from './icons'
import Sheet from './Sheet'

interface EditorValue {
  newTask(defaults?: Partial<TaskInput>): void
  editTask(task: Task): void
  newProject(): void
  editProject(project: Project): void
}

type Open =
  | { kind: 'task'; task?: Task; defaults?: Partial<TaskInput> }
  | { kind: 'project'; project?: Project }
  | null

const Ctx = createContext<EditorValue | null>(null)
export const useEditor = () => useContext(Ctx)!

export function EditorProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Open>(null)
  const close = useCallback(() => setOpen(null), [])

  const value: EditorValue = {
    newTask: (defaults) => setOpen({ kind: 'task', defaults }),
    editTask: (task) => setOpen({ kind: 'task', task }),
    newProject: () => setOpen({ kind: 'project' }),
    editProject: (project) => setOpen({ kind: 'project', project }),
  }

  return (
    <Ctx.Provider value={value}>
      {children}
      {open?.kind === 'task' && <TaskForm task={open.task} defaults={open.defaults} onClose={close} />}
      {open?.kind === 'project' && <ProjectForm project={open.project} onClose={close} />}
    </Ctx.Provider>
  )
}

function TaskForm({ task, defaults, onClose }: {
  task?: Task
  defaults?: Partial<TaskInput>
  onClose(): void
}) {
  const { projects, run } = useData()
  const [form, setForm] = useState<TaskInput>(() => {
    const base: TaskInput = {
      title: '', notes: '', projectId: null, dueDate: null, dueTime: null,
      status: 'todo', priority: 'medium', icon: 'copy', ...defaults,
    }
    if (!task) return base
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = task
    return rest
  })
  const set = <K extends keyof TaskInput>(key: K, v: TaskInput[K]) => setForm((f) => ({ ...f, [key]: v }))

  function submit(e: FormEvent) {
    e.preventDefault()
    const input = { ...form, title: form.title.trim(), notes: form.notes.trim() }
    if (!input.title) return
    run((s) => (task ? s.updateTask(task.id, input) : s.addTask(input)))
    onClose()
  }

  return (
    <Sheet title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <form onSubmit={submit}>
        <label>
          Title
          <input autoFocus={!task} required maxLength={200} value={form.title}
            onChange={(e) => set('title', e.target.value)} placeholder="What needs doing?" />
        </label>
        <label>
          Details
          <textarea rows={2} maxLength={2000} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
        </label>
        <label>
          Project
          <select value={form.projectId ?? ''} onChange={(e) => set('projectId', e.target.value || null)}>
            <option value="">No project</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <div className="row">
          <label>
            Due date
            <input type="date" value={form.dueDate ?? ''} onChange={(e) => set('dueDate', e.target.value || null)} />
          </label>
          <label>
            Time
            <input type="time" value={form.dueTime ?? ''} onChange={(e) => set('dueTime', e.target.value || null)} />
          </label>
        </div>
        <div className="row">
          <label>
            Status
            <select value={form.status} onChange={(e) => set('status', e.target.value as Status)}>
              <option value="todo">To do</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
            </select>
          </label>
          <label>
            Priority
            <select value={form.priority} onChange={(e) => set('priority', e.target.value as Priority)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
        </div>
        <p className="field-label" id="icon-label">Category</p>
        <div className="icon-picker" role="radiogroup" aria-labelledby="icon-label">
          {Object.entries(taskIcons).map(([key, Icon]) => (
            <button type="button" key={key} role="radio" aria-checked={form.icon === key}
              onClick={() => set('icon', key)}>
              <i><Icon size={18} /></i>
              {iconLabels[key]}
            </button>
          ))}
        </div>
        <button className="btn primary block">{task ? 'Save changes' : 'Add task'}</button>
      </form>
    </Sheet>
  )
}

function ProjectForm({ project, onClose }: { project?: Project; onClose(): void }) {
  const { projects, tasks, run } = useData()
  const [name, setName] = useState(project?.name ?? '')
  const [dueDate, setDueDate] = useState(project?.dueDate ?? '')

  function submit(e: FormEvent) {
    e.preventDefault()
    const input = { name: name.trim(), dueDate: dueDate || null }
    if (!input.name) return
    const number = Math.max(0, ...projects.map((p) => p.number)) + 1
    run((s) => (project ? s.updateProject(project.id, input) : s.addProject(input, number)))
    onClose()
  }

  function remove() {
    if (!project || !confirm(`Delete "${project.name}"? Its tasks will be kept.`)) return
    const ids = tasks.filter((t) => t.projectId === project.id).map((t) => t.id)
    run((s) => s.deleteProject(project.id, ids))
    onClose()
  }

  return (
    <Sheet title={project ? 'Edit project' : 'New project'} onClose={onClose}>
      <form onSubmit={submit}>
        <label>
          Name
          <input autoFocus={!project} required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Target date
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </label>
        <button className="btn primary block">{project ? 'Save changes' : 'Create project'}</button>
        {project && <button type="button" className="btn danger block" onClick={remove}>Delete project</button>}
      </form>
    </Sheet>
  )
}
