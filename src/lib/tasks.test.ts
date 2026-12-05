import { describe, expect, it } from 'vitest'
import type { Task } from '../types'
import { addDays, formatMonth, toKey, weekOf } from './dates'
import { matches, reminders, sortTasks } from './tasks'

const task = (over: Partial<Task>): Task => ({
  id: 'x', title: 'T', notes: '', projectId: null, dueDate: null, dueTime: null,
  status: 'todo', priority: 'medium', icon: 'copy', createdAt: 0, updatedAt: 0, ...over,
})

describe('dates', () => {
  it('uses the local calendar day', () => {
    expect(toKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    expect(toKey(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
  })
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
  })
  it('builds a Monday-first week, including from a Sunday', () => {
    const week = weekOf('2026-12-06') // a Sunday
    expect(week[0]).toBe('2026-11-30')
    expect(week[6]).toBe('2026-12-06')
  })
  it('formats the month heading', () => expect(formatMonth('2022-02-04')).toBe('Feb, 2022'))
})

describe('tasks', () => {
  it('sorts in-progress first, then by due date, undated last', () => {
    const sorted = sortTasks([
      task({ id: 'undated' }),
      task({ id: 'later', dueDate: '2026-12-20' }),
      task({ id: 'soon', dueDate: '2026-12-06' }),
      task({ id: 'active', status: 'in_progress' }),
    ])
    expect(sorted.map((t) => t.id)).toEqual(['active', 'soon', 'later', 'undated'])
  })
  it('groups reminders and ignores finished tasks', () => {
    const r = reminders(
      [
        task({ id: 'o', dueDate: '2026-12-01' }),
        task({ id: 't', dueDate: '2026-12-05' }),
        task({ id: 'u', dueDate: '2026-12-12' }),
        task({ id: 'far', dueDate: '2026-12-13' }),
        task({ id: 'done', dueDate: '2026-12-01', status: 'done' }),
      ],
      '2026-12-05',
    )
    expect([r.overdue, r.today, r.upcoming].map((g) => g.map((t) => t.id))).toEqual([['o'], ['t'], ['u']])
  })
  it('searches title, notes and project name', () => {
    expect(matches(task({ title: 'Sprint Design' }), '', 'sprint')).toBe(true)
    expect(matches(task({}), 'Medical App', 'medical')).toBe(true)
    expect(matches(task({}), '', 'zzz')).toBe(false)
  })
})
