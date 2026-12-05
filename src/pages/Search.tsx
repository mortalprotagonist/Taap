import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TaskList from '../components/TaskList'
import { useData } from '../data/DataContext'
import { matches, sortTasks } from '../lib/tasks'

export default function Search() {
  const { tasks, projects } = useData()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const results = sortTasks(
    tasks.filter((t) => matches(t, projects.find((p) => p.id === t.projectId)?.name ?? '', query)),
  )

  return (
    <>
      <div className="searchbar">
        <button className="icon-btn" aria-label="Back" onClick={() => navigate(-1)}><ArrowLeft /></button>
        <input autoFocus type="search" aria-label="Search tasks" placeholder="Search tasks or projects"
          value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <TaskList tasks={results} empty="No matching tasks." />
    </>
  )
}
