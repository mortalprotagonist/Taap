import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

const topics: [string, string[]][] = [
  ['Add a task', [
    'Tap Add Task on Home or Calendar. Only the title is required.',
    'A project is optional. Leave "No project" for a general task.',
    'Pick a due date to be able to set a time.',
    'Category groups similar work, such as calls or shopping.',
  ]],
  ['Update a task', [
    'Tap the coloured square to mark it done. Tap it again to reopen.',
    'Tap the task text to edit it.',
    'Use the three dots to start, finish, edit or delete.',
  ]],
  ['Home', [
    'Today: overdue, in progress and due today.',
    'Upcoming: the next 7 days.',
    'All: every unfinished task, including ones without a date.',
    'Category buttons narrow the list.',
    'Completed tasks are behind "Show completed".',
  ]],
  ['Projects', [
    'Choose "New project" to group related tasks.',
    'Tap a project to see only its tasks. The pencil edits it.',
    'Deleting a project keeps its tasks.',
  ]],
  ['Calendar and search', [
    'Choose a day to see what is due then. Large screens show the whole month.',
    'The magnifying glass searches titles, details and project names.',
  ]],
  ['Reminders and notifications', [
    'Reminders lists overdue tasks, today and the next 7 days.',
    'Turn on device notifications in Profile, on each device you use.',
    'They arrive only while Taap is open or still running in the background. A closed app sends nothing.',
  ]],
  ['Offline and install', [
    'You can keep working offline. Changes sync when you are back online.',
    'Android or computer: use "Install on this device" in Profile, or your browser menu.',
    'iPhone: in Safari, tap Share, then Add to Home Screen.',
  ]],
]

export default function Help() {
  return (
    <div className="help">
      <div className="topbar">
        <Link className="icon-btn" to="/profile" aria-label="Back"><ArrowLeft /></Link>
      </div>
      <h1 className="page-title">How to use Taap</h1>
      {topics.map(([title, points], i) => (
        <details className="panel" key={title} open={i === 0}>
          <summary>{title}</summary>
          <ul>{points.map((p) => <li key={p}>{p}</li>)}</ul>
        </details>
      ))}
    </div>
  )
}
