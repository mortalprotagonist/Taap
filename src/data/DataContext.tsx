import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { db } from '../lib/firebase'
import type { Project, Task } from '../types'
import { firestoreStore } from './firestoreStore'
import { localStore } from './localStore'
import type { Store } from './store'

interface DataValue {
  tasks: Task[]
  projects: Project[]
  ready: boolean
  error: string | null
  clearError(): void
  /**
   * Runs a write without blocking the UI. Firestore only resolves a write once the
   * server confirms it, so awaiting it would freeze the app while offline.
   */
  run(action: (store: Store) => Promise<void>): void
}

const Ctx = createContext<DataValue | null>(null)

function explain(e: unknown): string {
  const code = (e as { code?: string }).code
  if (code === 'permission-denied') {
    return 'Firebase refused the request. Check that firestore.rules is published.'
  }
  if (code === 'not-found') return 'That item was deleted on another device.'
  return e instanceof Error ? e.message : 'Something went wrong.'
}

export function DataProvider({ uid, children }: { uid: string; children: ReactNode }) {
  const store = useMemo(() => (db ? firestoreStore(db, uid) : localStore()), [uid])
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [projects, setProjects] = useState<Project[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fail = (e: Error) => setError(explain(e))
    const stopTasks = store.subscribeTasks(setTasks, fail)
    const stopProjects = store.subscribeProjects(
      (list) => setProjects([...list].sort((a, b) => a.createdAt - b.createdAt)),
      fail,
    )
    return () => {
      stopTasks()
      stopProjects()
    }
  }, [store])

  const run = useCallback(
    (action: (s: Store) => Promise<void>) => {
      action(store).catch((e) => setError(explain(e)))
    },
    [store],
  )

  const value: DataValue = {
    tasks: tasks ?? [],
    projects: projects ?? [],
    ready: tasks !== null && projects !== null,
    error,
    clearError: () => setError(null),
    run,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useData = () => useContext(Ctx)!
