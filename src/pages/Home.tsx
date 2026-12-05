import { Code, Menu, PenTool, Pencil, Plus, Search as SearchIcon, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CategoryFilter, { activeCategory, inCategory } from '../components/CategoryFilter'
import { useEditor } from '../components/Editor'
import TaskList from '../components/TaskList'
import { useAuth } from '../data/AuthContext'
import { useData } from '../data/DataContext'
import { formatLong, todayKey } from '../lib/dates'
import { homeCompleted, homeGroups, type HomeTab } from '../lib/tasks'

const tabs: { id: HomeTab; label: string; empty: string }[] = [
  { id: 'today', label: 'Today', empty: 'Nothing for today. Check Upcoming or All.' },
  { id: 'upcoming', label: 'Upcoming', empty: 'Nothing due in the next 7 days.' },
  { id: 'all', label: 'All', empty: 'No open tasks. Add one to get started.' },
]

export default function Home() {
  const { user } = useAuth()
  const { tasks, projects } = useData()
  const { newTask, newProject, editProject } = useEditor()
  const [params, setParams] = useSearchParams()
  const selected = params.get('project')
  const setSelected = (id: string | null) => setParams(id ? { project: id } : {}, { replace: true })
  const [drawer, setDrawer] = useState(false)
  const [showDone, setShowDone] = useState(false)
  const [tab, setTab] = useState<HomeTab>('today')
  const [chosen, setChosen] = useState<string | null>(null)
  const cards = useRef<HTMLDivElement>(null)

  // A deleted project must not stay selected.
  const current = projects.some((p) => p.id === selected) ? selected : null

  useEffect(() => {
    const row = cards.current
    const card = row?.querySelector<HTMLElement>(`[data-id="${current}"]`)
    if (row) row.scrollTo({ left: card ? card.offsetLeft - 24 : 0, behavior: 'smooth' })
  }, [current])

  // Filters apply in order: project, then tab, then category.
  const today = todayKey()
  const visible = current ? tasks.filter((t) => t.projectId === current) : tasks
  const inTab = homeGroups(visible, today, tab).flatMap((g) => g.tasks)
  const finished = homeCompleted(visible, today, tab)
  const category = activeCategory(inTab, chosen)
  const groups = homeGroups(inCategory(visible, category), today, tab)
  const done = inCategory(finished, category)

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
      <div className="tabs" role="group" aria-label="Show tasks for" data-active={tab}>
        {tabs.map((t) => (
          <button key={t.id} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>
      <CategoryFilter tasks={inTab} value={category} onChange={setChosen} />

      <div className="board" key={`${tab}-${category}-${current}`}>
        {!groups.length && <p className="empty">{tabs.find((t) => t.id === tab)!.empty}</p>}
        {groups.map((g) => (
          <section key={g.key} className="group">
            {g.title && <h3>{g.title} ({g.tasks.length})</h3>}
            <TaskList tasks={g.tasks} />
          </section>
        ))}
      </div>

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
