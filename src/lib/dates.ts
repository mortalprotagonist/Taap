// All task dates are plain local calendar days ("YYYY-MM-DD"), so they never
// shift when the timezone changes. Do not use toISOString() for these.

export function toKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key: string, n: number): string {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

/** The seven days (Monday first) of the week containing `key`. */
export function weekOf(key: string): string[] {
  const offset = (fromKey(key).getDay() + 6) % 7
  const monday = addDays(key, -offset)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

export const todayKey = () => toKey(new Date())

export function formatLong(key: string): string {
  return fromKey(key).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export function formatShort(key: string): string {
  return fromKey(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatMonth(key: string): string {
  const d = fromKey(key)
  return `${d.toLocaleDateString('en-US', { month: 'short' })}, ${d.getFullYear()}`
}

export function formatDay(key: string): string {
  return fromKey(key).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export const weekdayShort = (key: string) =>
  fromKey(key).toLocaleDateString('en-US', { weekday: 'short' })
