import { describe, expect, it } from 'vitest'
import type { Task } from '../types'
import { addDays, addMonths, formatMonth, monthGrid, toKey, weekOf } from './dates'
import { homeCompleted, homeGroups, matches, reminders, sortTasks, type HomeTab } from './tasks'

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

describe('home tabs', () => {
  const today = '2026-12-06'
  const list = [
    task({ id: 'late', dueDate: '2026-12-01', status: 'in_progress' }),
    task({ id: 'active', status: 'in_progress' }),
    task({ id: 'now', dueDate: today }),
    task({ id: 'tomorrow', dueDate: '2026-12-07' }),
    task({ id: 'day7', dueDate: '2026-12-13' }),
    task({ id: 'day8', dueDate: '2026-12-14' }),
    task({ id: 'undated' }),
    task({ id: 'doneToday', dueDate: today, status: 'done' }),
    task({ id: 'doneOld', dueDate: '2026-12-01', status: 'done' }),
  ]
  const ids = (tab: HomeTab) => homeGroups(list, today, tab).map((g) => g.tasks.map((t) => t.id))

  it('Today: overdue, in progress, due today, each task once', () => {
    expect(ids('today')).toEqual([['late'], ['active'], ['now']])
  })
  it('Upcoming: the next 7 days only, one group per day', () => {
    expect(ids('upcoming')).toEqual([['tomorrow'], ['day7']])
  })
  it('All: every unfinished task', () => {
    expect(ids('all').flat().sort()).toEqual(['active', 'day7', 'day8', 'late', 'now', 'tomorrow', 'undated'])
  })
  it('offers finished tasks per tab', () => {
    expect(homeCompleted(list, today, 'today').map((t) => t.id)).toEqual(['doneToday'])
    expect(homeCompleted(list, today, 'upcoming')).toEqual([])
    expect(homeCompleted(list, today, 'all')).toHaveLength(2)
  })
})

describe('month calendar', () => {
  it('clamps when the next month is shorter', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28')
    expect(addMonths('2027-01-15', -1)).toBe('2026-12-15')
  })
  it('covers the month with whole Monday-first weeks', () => {
    const grid = monthGrid('2026-12-06')
    expect(grid[0]).toBe('2026-11-30')
    expect(grid[grid.length - 1]).toBe('2027-01-03')
    expect(grid).toHaveLength(35)
  })
})
