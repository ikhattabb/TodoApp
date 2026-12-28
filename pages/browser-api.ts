// Storage adapter used only by the GitHub Pages build.
export interface Todo {
  id: number
  title: string
  isDone: boolean
  createdAt: string
}
export type TodoInput = Pick<Todo, 'title' | 'isDone'>
export const titleLimit = 200
export class ApiError extends Error {
  constructor(public status: number) {
    super(`Unable to update task (${status})`)
  }
}

const scope = new URL('.', document.baseURI).pathname
const key = `grove:${scope}:todos:v1`

function read(): Todo[] {
  const data = localStorage.getItem(key)
  if (!data) return []
  const todos: Todo[] = JSON.parse(data)
  if (!Array.isArray(todos) || todos.some(task => !task ||
      !Number.isSafeInteger(task.id) || typeof task.title !== 'string' ||
      typeof task.isDone !== 'boolean' || !Number.isFinite(Date.parse(task.createdAt)))) {
    throw new Error('Invalid saved list')
  }
  return todos
}

function write(todos: Todo[]) {
  localStorage.setItem(key, JSON.stringify(todos))
}

function titleOf(input: string) {
  const title = input.trim()
  if (!title || title.length > titleLimit) throw new ApiError(400)
  return title
}

export const todosApi = {
  async list(signal: AbortSignal) {
    signal.throwIfAborted()
    return read()
  },
  async add(title: string) {
    const todos = read()
    const id = todos.reduce((max, task) => Math.max(task.id, max), 0) + 1
    const task: Todo = { id, title: titleOf(title), isDone: false, createdAt: new Date().toISOString() }
    write([...todos, task])
    return task
  },
  async update(id: number, input: TodoInput) {
    const todos = read()
    const index = todos.findIndex(task => task.id === id)
    if (index < 0) throw new ApiError(404)
    const task = { ...todos[index], title: titleOf(input.title), isDone: input.isDone }
    todos[index] = task
    write(todos)
    return task
  },
  async remove(id: number) {
    const todos = read()
    const kept = todos.filter(task => task.id !== id)
    if (kept.length === todos.length) throw new ApiError(404)
    write(kept)
  },
}
