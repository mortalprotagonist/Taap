import { describe, expect, it } from 'vitest'
import type { Task } from '../types'
import { cleanTask, dueAlerts, whereToFind } from './rules'

const task = (over: Partial<Task>): Task => ({
  id: 'x', title: 'T', notes: '', projectId: null, dueDate: null, dueTime: null,
  status: 'todo', priority: 'medium', icon: 'copy', createdAt: 0, updatedAt: 0, ...over,
})
const today = '2026-12-06'
const at = (h: number, m: number) => new Date(2026, 11, 6, h, m)

describe('cleanTask', () => {
  it('trims, drops a time without a date and a missing project', () => {
    const t = cleanTask(task({ title: '  Hi  ', dueTime: '10:00', projectId: 'gone' }), ['p1'])
    expect([t.title, t.dueTime, t.projectId]).toEqual(['Hi', null, null])
  })
})

describe('whereToFind', () => {
  it('names the view that holds the new task', () => {
    expect(whereToFind(task({}), today)).toContain('under All')
    expect(whereToFind(task({ dueDate: today }), today)).toContain('Today')
    expect(whereToFind(task({ dueDate: '2026-12-09' }), today)).toContain('Upcoming')
    expect(whereToFind(task({ dueDate: '2026-12-30' }), today)).toContain('Calendar')
    expect(whereToFind(task({ dueDate: '2026-12-01' }), today)).toContain('overdue')
  })
})

describe('dueAlerts', () => {
  const timed = task({ id: 'a', title: 'Call', dueDate: today, dueTime: '10:00' })
  const keys = (now: Date, list = [timed]) => dueAlerts(list, now, today).map((a) => a.key)

  it('alerts a timed task from 15 minutes before until an hour after', () => {
    const key = `${today}:10:00:a`
    expect(keys(at(9, 44))).not.toContain(key)
    expect(keys(at(9, 45))).toContain(key)
    expect(keys(at(10, 59))).toContain(key)
    expect(keys(at(11, 0))).not.toContain(key)
  })
  it('summarises, and stays quiet when nothing is due or all is done', () => {
    expect(dueAlerts([timed], at(8, 0), today)[0].body).toBe('1 due today')
    expect(dueAlerts([task({ dueDate: today, status: 'done' })], at(8, 0), today)).toEqual([])
    expect(dueAlerts([task({})], at(8, 0), today)).toEqual([])
  })
})
