import { ArrowLeft, ChevronLeft, ChevronRight, Plus, Search as SearchIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import CategoryFilter, { activeCategory, inCategory } from '../components/CategoryFilter'
import { useEditor } from '../components/Editor'
import TaskList from '../components/TaskList'
import MonthGrid from '../components/MonthGrid'
import { useData } from '../data/DataContext'
import { addDays, formatMonth, formatShort, fromKey, todayKey, weekdayShort, weekOf } from '../lib/dates'
import { sortTasks } from '../lib/tasks'

export default function Calendar() {
  const { tasks } = useData()
  const { newTask } = useEditor()
  const [day, setDay] = useState(todayKey)
  const [chosen, setChosen] = useState<string | null>(null)
  const today = todayKey()
  const dayTasks = sortTasks(tasks.filter((t) => t.dueDate === day))
  const category = activeCategory(dayTasks, chosen)

  return (
    <>
      <div className="topbar">
        <Link className="icon-btn" to="/" aria-label="Back"><ArrowLeft /></Link>
        <Link className="icon-btn" to="/search" aria-label="Search"><SearchIcon /></Link>
      </div>

      <div className="section-head">
        <label className="month">
          <h1>{formatMonth(day)}</h1>
          <input type="date" aria-label="Jump to date" value={day}
            onClick={(e) => e.currentTarget.showPicker?.()}
            onChange={(e) => e.target.value && setDay(e.target.value)} />
        </label>
        <button className="btn primary" onClick={() => newTask({ dueDate: day })}><Plus size={16} />Add Task</button>
      </div>

      <div className="calendar-layout">
      <MonthGrid tasks={tasks} day={day} onSelect={setDay} />
      <div className="week-nav">
        <button className="link" onClick={() => setDay(addDays(day, -7))}><ChevronLeft size={16} />Prev week</button>
        {day !== today && <button className="link" onClick={() => setDay(today)}>Today</button>}
        <button className="link" onClick={() => setDay(addDays(day, 7))}>Next week<ChevronRight size={16} /></button>
      </div>

      <div className="week">
        {weekOf(day).map((key) => (
          <button key={key} aria-pressed={key === day} className={key === today ? 'today' : ''} onClick={() => setDay(key)}>
            <span>{weekdayShort(key)}</span>
            <b>{fromKey(key).getDate()}</b>
            <i className={tasks.some((t) => t.dueDate === key && t.status !== 'done') ? 'dot' : ''} />
          </button>
        ))}
      </div>

      <div className="day-panel">
      <h2>Tasks <span className="wide-only">· {formatShort(day)}</span></h2>
      <CategoryFilter tasks={dayTasks} value={category} onChange={setChosen} />
      <TaskList tasks={inCategory(dayTasks, category)} empty={`Nothing due on ${formatShort(day)}.`} />
      </div>
      </div>
    </>
  )
}
