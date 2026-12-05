import type { Task } from '../types'
import { categoryOf, iconLabels, taskIcons } from './icons'

/** The chosen category, or null when none of the listed tasks has it. */
export const activeCategory = (tasks: Task[], chosen: string | null) =>
  tasks.some((t) => categoryOf(t.icon) === chosen) ? chosen : null

export const inCategory = (tasks: Task[], category: string | null) =>
  category ? tasks.filter((t) => categoryOf(t.icon) === category) : tasks

export default function CategoryFilter({ tasks, value, onChange }: {
  tasks: Task[]
  value: string | null
  onChange(category: string | null): void
}) {
  if (!tasks.length) return null
  return (
    <div className="chips categories" role="group" aria-label="Filter by category">
      <button aria-pressed={!value} onClick={() => onChange(null)}>All categories</button>
      {Object.entries(iconLabels).map(([key, label]) => {
        const count = inCategory(tasks, key).length
        if (!count) return null
        const Icon = taskIcons[key]
        return (
          <button key={key} aria-pressed={value === key} onClick={() => onChange(key)}>
            <Icon size={14} />{label} ({count})
          </button>
        )
      })}
    </div>
  )
}
