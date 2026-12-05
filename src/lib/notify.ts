// Device notifications raised by the app itself. They only work while Taap is
// open or still running in the background; there is no push server.
import { useEffect, useState } from 'react'
import type { Task } from '../types'
import { todayKey } from './dates'
import { dueAlerts } from './rules'

const ENABLED = 'taap-alerts-on'
const SENT = 'taap-alerts-sent'
const CHANGED = 'taap-alerts-changed'

export const alertsSupported = () => 'Notification' in window

function stored(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

const isOn = () => alertsSupported() && Notification.permission === 'granted' && stored(ENABLED) === '1'

async function show(title: string, body: string, tag: string) {
  const options = { body, tag, icon: `${import.meta.env.BASE_URL}icon-192.png` }
  // Android only allows notifications through the service worker.
  const registration = await navigator.serviceWorker?.getRegistration()
  if (registration) await registration.showNotification(title, options)
  else new Notification(title, options)
}

/** On/off switch for this device. */
export function useAlertSetting() {
  const [on, setOn] = useState(isOn)

  async function toggle() {
    const next = !on
    if (next && (await Notification.requestPermission()) !== 'granted') return
    localStorage.setItem(ENABLED, next ? '1' : '0')
    setOn(next)
    window.dispatchEvent(new Event(CHANGED))
    if (next) await show('Notifications are on', 'Taap will remind you while it is running.', 'taap-welcome')
  }

  return { on, toggle, blocked: alertsSupported() && Notification.permission === 'denied' }
}

/** Checks twice a minute for alerts that have not been sent yet. */
export function useReminderAlerts(tasks: Task[], ready: boolean) {
  useEffect(() => {
    if (!ready) return
    const check = () => {
      if (!isOn()) return
      const today = todayKey()
      let sent: string[] = []
      try {
        sent = JSON.parse(stored(SENT) ?? '[]')
      } catch {
        // Start again if the list is unreadable.
      }
      const fresh = dueAlerts(tasks, new Date(), today).filter((a) => !sent.includes(a.key))
      if (!fresh.length) return
      // Remember today's and future alerts only, so the list stays small.
      const keep = [...sent, ...fresh.map((a) => a.key)].filter((k) => k.slice(0, 10) >= today)
      localStorage.setItem(SENT, JSON.stringify(keep))
      fresh.forEach((a) => void show(a.title, a.body, a.key).catch(() => {}))
    }
    // Short delay so a burst of task updates produces one check.
    const first = setTimeout(check, 1000)
    const timer = setInterval(check, 30_000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener(CHANGED, check)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener(CHANGED, check)
    }
  }, [tasks, ready])
}

/** Re-renders each minute and on return to the app, so "today" moves on at midnight. */
export function useClock() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const tick = () => setTick((n) => n + 1)
    const timer = setInterval(tick, 60_000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
}
