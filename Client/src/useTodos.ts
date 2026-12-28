import { useEffect, useState } from 'react'
import { ApiError, todosApi, type Todo } from './api'

type Problem = 'missing' | 'invalid' | 'failed'
type LoadState = 'loading' | 'ready' | 'error'

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [status, setStatus] = useState<LoadState>('loading')
  const [pending, setPending] = useState<'add' | 'update' | 'remove' | null>(null)
  const saving = pending !== null
  const [error, setError] = useState<Problem | null>(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(15000)])
    todosApi.list(signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setTodos(data)
        setStatus('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })
    return () => controller.abort()
  }, [revision])

  function refresh() {
    setError(null)
    setStatus('loading')
    setRevision((value) => value + 1)
  }

  // Wait for the server before reflecting each change in the list.
  async function save(operation: NonNullable<typeof pending>, action: () => Promise<void>): Promise<boolean> {
    if (saving || status !== 'ready') return false
    setError(null)
    setPending(operation)
    try {
      await action()
      return true
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) setError('missing')
      else if (err instanceof ApiError && err.status === 400) setError('invalid')
      else setError('failed')
      return false
    } finally {
      setPending(null)
    }
  }

  const add = (title: string) => save('add', async () => {
    const created = await todosApi.add(title)
    setTodos((items) => [created, ...items])
  })

  const update = (todo: Todo) => save('update', async () => {
    const { id, title, isDone } = todo
    const updated = await todosApi.update(id, { title, isDone })
    setTodos((items) => items.map((item) => item.id === id ? updated : item))
  })

  const remove = (id: number) => save('remove', async () => {
    await todosApi.remove(id)
    setTodos((items) => items.filter((item) => item.id !== id))
  })

  return { todos, status, saving, adding: pending === 'add', error, refresh, add, update, remove, clearError: () => setError(null) }
}
