import { Check, EllipsisVertical, Pencil, Play, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useData } from '../data/DataContext'
import { formatShort, todayKey } from '../lib/dates'
import type { Status, Task } from '../types'
import { useEditor } from './Editor'
import { taskIcons } from './icons'

export default function TaskList({ tasks, empty }: { tasks: Task[]; empty?: string }) {
  if (!tasks.length) return empty ? <p className="empty">{empty}</p> : null
  return <ul className="task-list">{tasks.map((t) => <TaskRow key={t.id} task={t} />)}</ul>
}

function TaskRow({ task }: { task: Task }) {
  const { projects, run } = useData()
  const { editTask } = useEditor()
  const [menu, setMenu] = useState(false)
  const [ticking, setTicking] = useState(false)
  const ref = useRef<HTMLLIElement>(null)

  useEffect(() => {
    if (!menu) return
    const outside = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setMenu(false)
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [menu])

  const Icon = taskIcons[task.icon] ?? taskIcons.copy
  const project = projects.find((p) => p.id === task.projectId)
  const done = task.status === 'done'
  const ticked = done || ticking
  const overdue = !done && task.dueDate !== null && task.dueDate < todayKey()
  const subtitle = task.notes || project?.name || 'No project'
  const setStatus = (status: Status) => {
    setMenu(false)
    if (ticking) return
    const save = () => run((s) => s.updateTask(task.id, { status }))
    if (status !== 'done') return save()
    // Let the tick be seen before the row leaves the list.
    setTicking(true)
    setTimeout(() => {
      save()
      setTicking(false)
    }, 350)
  }

  return (
    <li ref={ref} className={`task${ticked ? ' done' : ''}${ticking ? ' ticking' : ''}`}>
      <button className="task-icon" aria-label={done ? 'Reopen task' : 'Mark as done'}
        onClick={() => setStatus(done ? 'todo' : 'done')}>
        {ticked ? <Check size={20} /> : <Icon size={20} />}
      </button>
      <button className="task-body" onClick={() => editTask(task)}>
        <strong>{task.title}</strong>
        <span>{subtitle}</span>
        <span className="meta">
          {task.status === 'in_progress' && <em className="tag active">In progress</em>}
          {task.priority === 'high' && !done && <em className="tag high">High</em>}
          {task.dueDate && (
            <em className={overdue ? 'tag late' : 'tag'}>
              {formatShort(task.dueDate)}{task.dueTime ? `, ${task.dueTime}` : ''}
            </em>
          )}
        </span>
      </button>
      <button className="icon-btn" aria-label="Task options" aria-expanded={menu} onClick={() => setMenu(!menu)}>
        <EllipsisVertical size={18} />
      </button>
      {menu && (
        <div className="menu">
          {task.status === 'todo' && <button onClick={() => setStatus('in_progress')}><Play size={16} />Start</button>}
          {done
            ? <button onClick={() => setStatus('todo')}><RotateCcw size={16} />Reopen</button>
            : <button onClick={() => setStatus('done')}><Check size={16} />Mark done</button>}
          <button onClick={() => { setMenu(false); editTask(task) }}><Pencil size={16} />Edit</button>
          <button className="danger" onClick={() => {
            setMenu(false)
            if (confirm(`Delete "${task.title}"?`)) run((s) => s.deleteTask(task.id))
          }}><Trash2 size={16} />Delete</button>
        </div>
      )}
    </li>
  )
}
