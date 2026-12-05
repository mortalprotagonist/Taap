// Add/edit sheets for tasks and projects, openable from any page.
import { createContext, useCallback, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useData } from '../data/DataContext'
import { todayKey } from '../lib/dates'
import { cleanTask, whereToFind } from '../lib/rules'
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
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  const value: EditorValue = {
    newTask: (defaults) => setOpen({ kind: 'task', defaults }),
    editTask: (task) => setOpen({ kind: 'task', task }),
    newProject: () => setOpen({ kind: 'project' }),
    editProject: (project) => setOpen({ kind: 'project', project }),
  }

  return (
    <Ctx.Provider value={value}>
      {children}
      {open?.kind === 'task' && (
        <TaskForm task={open.task} defaults={open.defaults} onClose={close} onAdded={setNotice} />
      )}
      {notice && <div className="toast" role="status">{notice}</div>}
      {open?.kind === 'project' && <ProjectForm project={open.project} onClose={close} />}
    </Ctx.Provider>
  )
}

function TaskForm({ task, defaults, onClose, onAdded }: {
  task?: Task
  defaults?: Partial<TaskInput>
  onClose(): void
  onAdded(message: string): void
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
  const [initial] = useState(() => JSON.stringify(form))
  const [problem, setProblem] = useState('')
  const today = todayKey()

  // Do not lose typed text to a stray tap outside the form or the Escape key.
  function dismiss() {
    if (JSON.stringify(form) === initial || confirm('Discard your changes?')) onClose()
  }
  const set = <K extends keyof TaskInput>(key: K, v: TaskInput[K]) => setForm((f) => ({ ...f, [key]: v }))

  function submit(e: FormEvent) {
    e.preventDefault()
    const input = cleanTask(form, projects.map((p) => p.id))
    if (!input.title) return setProblem('Give the task a title.')
    run((s) => (task ? s.updateTask(task.id, input) : s.addTask(input)))
    if (!task) onAdded(whereToFind(input, todayKey()))
    onClose()
  }

  return (
    <Sheet title={task ? 'Edit task' : 'New task'} onClose={dismiss}>
      <form onSubmit={submit}>
        <label>
          Title
          <input autoFocus={!task} required maxLength={200} value={form.title}
            onChange={(e) => { set('title', e.target.value); setProblem('') }} placeholder="What needs doing?" />
        </label>
        {problem && <p className="note" role="alert">{problem}</p>}
        <label>
          Details
          <textarea rows={2} maxLength={2000} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
        </label>
        <label>
          Project (optional)
          <select value={form.projectId ?? ''} onChange={(e) => set('projectId', e.target.value || null)}>
            <option value="">No project (general task)</option>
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
            <input type="time" value={form.dueDate ? form.dueTime ?? '' : ''} disabled={!form.dueDate}
              onChange={(e) => set('dueTime', e.target.value || null)} />
          </label>
        </div>
        {!form.dueDate && <p className="hint">Pick a date to set a time.</p>}
        {form.dueDate && form.dueDate < today && form.status !== 'done' && (
          <p className="hint">This date has passed, so the task will show as overdue.</p>
        )}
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
  const [problem, setProblem] = useState('')

  function submit(e: FormEvent) {
    e.preventDefault()
    const input = { name: name.trim(), dueDate: dueDate || null }
    if (!input.name) return setProblem('Give the project a name.')
    const taken = projects.some((p) => p.id !== project?.id && p.name.toLowerCase() === input.name.toLowerCase())
    if (taken) return setProblem('You already have a project with that name.')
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
          <input autoFocus={!project} required maxLength={80} value={name}
            onChange={(e) => { setName(e.target.value); setProblem('') }} />
        </label>
        {problem && <p className="note" role="alert">{problem}</p>}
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
