// ASP.NET Core serializes the Todo record to camelCase JSON.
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
    super(`Todo API returned HTTP ${status}`)
  }
}

async function request<T>(path: string, method = 'GET', data?: TodoInput, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/todos' + path, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined,
    cache: 'no-store',
    signal: signal ?? AbortSignal.timeout(15000),
  })

  if (!response.ok) throw new ApiError(response.status)
  // DELETE returns an empty response.
  if (response.status === 204) return undefined as T
  return response.json()
}

export const todosApi = {
  list: (signal: AbortSignal) => request<Todo[]>('', 'GET', undefined, signal),
  add: (title: string) => request<Todo>('', 'POST', { title, isDone: false }),
  update: (id: number, input: TodoInput) => request<Todo>(`/${id}`, 'PUT', input),
  remove: (id: number) => request<void>(`/${id}`, 'DELETE'),
}
