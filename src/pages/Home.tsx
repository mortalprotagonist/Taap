import { Code, Menu, PenTool, Pencil, Plus, Search as SearchIcon, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useEditor } from '../components/Editor'
import TaskList from '../components/TaskList'
import { useAuth } from '../data/AuthContext'
import { useData } from '../data/DataContext'
import { formatLong } from '../lib/dates'
import { sortTasks } from '../lib/tasks'

export default function Home() {
  const { user } = useAuth()
  const { tasks, projects } = useData()
  const { newTask, newProject, editProject } = useEditor()
  const [selected, setSelected] = useState<string | null>(null)
  const [drawer, setDrawer] = useState(false)
  const [showDone, setShowDone] = useState(false)
  const cards = useRef<HTMLDivElement>(null)

  // A deleted project must not stay selected.
  const current = projects.some((p) => p.id === selected) ? selected : null

  useEffect(() => {
    const row = cards.current
    const card = row?.querySelector<HTMLElement>(`[data-id="${current}"]`)
    if (row) row.scrollTo({ left: card ? card.offsetLeft - 24 : 0, behavior: 'smooth' })
  }, [current])

  const visible = sortTasks(current ? tasks.filter((t) => t.projectId === current) : tasks)
  const open = visible.filter((t) => t.status !== 'done')
  const done = visible.filter((t) => t.status === 'done')

  return (
    <>
      <div className="topbar">
        <button className="icon-btn" aria-label="Menu" onClick={() => setDrawer(true)}><Menu /></button>
        <Link className="icon-btn" to="/search" aria-label="Search"><SearchIcon /></Link>
      </div>

      <h1 className="greeting">Hi {user!.name.split(' ')[0]}!</h1>
      <p className="muted">Have a nice day.</p>

      <div className="chips">
        <button aria-pressed={!current} onClick={() => setSelected(null)}>All</button>
        {projects.map((p) => (
          <button key={p.id} aria-pressed={current === p.id} onClick={() => setSelected(p.id)}>{p.name}</button>
        ))}
      </div>

      <div className="cards" ref={cards}>
        {projects.map((p, i) => {
          const mine = tasks.filter((t) => t.projectId === p.id)
          const complete = mine.filter((t) => t.status === 'done').length
          const active = current ? current === p.id : i === 0
          const Icon = i % 2 ? Code : PenTool
          return (
            <article key={p.id} data-id={p.id} className={`card${active ? ' active' : ''}`}>
              <button className="card-main" onClick={() => setSelected(p.id)}>
                <span className="card-tag"><i><Icon size={14} /></i>Project #{p.number}</span>
                <strong>{p.name}</strong>
                <small>{p.dueDate ? formatLong(p.dueDate) : 'No target date'}</small>
                <span className="bar"><span style={{ width: `${mine.length ? (complete / mine.length) * 100 : 0}%` }} /></span>
                <small>{complete}/{mine.length} done</small>
              </button>
              <button className="card-edit" aria-label={`Edit ${p.name}`} onClick={() => editProject(p)}>
                <Pencil size={14} />
              </button>
            </article>
          )
        })}
        <button className="card add" onClick={newProject}><Plus />New project</button>
      </div>

      <div className="section-head">
        <h2>Progress</h2>
        <button className="btn primary" onClick={() => newTask({ projectId: current })}>
          <Plus size={16} />Add Task
        </button>
      </div>
      <TaskList tasks={open} empty="No open tasks. Add one to get started." />

      {done.length > 0 && (
        <>
          <button className="link" onClick={() => setShowDone(!showDone)}>
            {showDone ? 'Hide' : 'Show'} completed ({done.length})
          </button>
          {showDone && <TaskList tasks={done} />}
        </>
      )}

      {drawer && (
        <div className="overlay left" onClick={() => setDrawer(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn" aria-label="Close menu" onClick={() => setDrawer(false)}><X /></button>
            <h2>Projects</h2>
            <button onClick={() => { setSelected(null); setDrawer(false) }}>All tasks</button>
            {projects.map((p) => (
              <button key={p.id} onClick={() => { setSelected(p.id); setDrawer(false) }}>{p.name}</button>
            ))}
            <button className="link" onClick={() => { setDrawer(false); newProject() }}>+ New project</button>
          </aside>
        </div>
      )}
    </>
  )
}
