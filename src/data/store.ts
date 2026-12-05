import type { Project, ProjectInput, Task, TaskInput } from '../types'

/** Everything the UI needs from a backend. Implemented by Firestore and by localStorage. */
export interface Store {
  subscribeTasks(onData: (tasks: Task[]) => void, onError: (e: Error) => void): () => void
  subscribeProjects(onData: (projects: Project[]) => void, onError: (e: Error) => void): () => void
  addTask(input: TaskInput): Promise<void>
  updateTask(id: string, patch: Partial<TaskInput>): Promise<void>
  deleteTask(id: string): Promise<void>
  addProject(input: ProjectInput, number: number): Promise<void>
  updateProject(id: string, patch: Partial<ProjectInput>): Promise<void>
  /** Removes the project; its tasks are kept and become "No project". */
  deleteProject(id: string, taskIds: string[]): Promise<void>
}
