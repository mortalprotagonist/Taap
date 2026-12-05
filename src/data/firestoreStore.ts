import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'
import type { Project, Task } from '../types'
import type { Store } from './store'

// Layout: users/{uid}/tasks/{id} and users/{uid}/projects/{id}
export function firestoreStore(db: Firestore, uid: string): Store {
  const tasks = collection(db, 'users', uid, 'tasks')
  const projects = collection(db, 'users', uid, 'projects')

  return {
    subscribeTasks: (onData, onError) =>
      onSnapshot(
        tasks,
        (snap) => onData(snap.docs.map((d) => ({ ...(d.data() as Omit<Task, 'id'>), id: d.id }))),
        onError,
      ),
    subscribeProjects: (onData, onError) =>
      onSnapshot(
        projects,
        (snap) => onData(snap.docs.map((d) => ({ ...(d.data() as Omit<Project, 'id'>), id: d.id }))),
        onError,
      ),
    async addTask(input) {
      const now = Date.now()
      await addDoc(tasks, { ...input, createdAt: now, updatedAt: now })
    },
    async updateTask(id, patch) {
      await updateDoc(doc(tasks, id), { ...patch, updatedAt: Date.now() })
    },
    async deleteTask(id) {
      await deleteDoc(doc(tasks, id))
    },
    async addProject(input, number) {
      await addDoc(projects, { ...input, number, createdAt: Date.now() })
    },
    async updateProject(id, patch) {
      await updateDoc(doc(projects, id), patch)
    },
    async deleteProject(id, taskIds) {
      // A batch holds at most 500 writes.
      const commits: Promise<void>[] = []
      for (let i = 0; i < taskIds.length; i += 450) {
        const batch = writeBatch(db)
        for (const taskId of taskIds.slice(i, i + 450)) {
          batch.update(doc(tasks, taskId), { projectId: null, updatedAt: Date.now() })
        }
        commits.push(batch.commit())
      }
      commits.push(deleteDoc(doc(projects, id)))
      await Promise.all(commits)
    },
  }
}
