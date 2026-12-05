import { useEffect, useState } from 'react'

interface InstallEvent extends Event {
  prompt(): Promise<void>
}

// Captured at module load: the browser may fire this before React mounts the Profile page.
let deferred: InstallEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferred = e as InstallEvent
  notify()
})
window.addEventListener('appinstalled', () => {
  deferred = null
  notify()
})

export function useInstall() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const l = () => setTick((n) => n + 1)
    listeners.add(l)
    return () => void listeners.delete(l)
  }, [])

  return {
    installed: window.matchMedia('(display-mode: standalone)').matches,
    isIos: /iphone|ipad|ipod/i.test(navigator.userAgent),
    install: deferred
      ? async () => {
          await deferred?.prompt()
          deferred = null
          notify()
        }
      : null,
  }
}

export function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return online
}
