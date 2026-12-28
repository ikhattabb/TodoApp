import { useState } from 'react'
import { ArrowUpDown, Check, ChevronDown, Pencil, Search, Trash2, X } from 'lucide-react'
import type { Todo } from '../api'
import type { Labels } from '../labels'
import type { DialogState } from './TaskDialog'

const filters = ['all', 'active', 'completed'] as const
const sorts = ['newest', 'oldest', 'name'] as const

export type Filter = typeof filters[number]
type Sort = typeof sorts[number]

interface Props {
  text: Labels
  todos: Todo[]
  completed: number
  busy: boolean
  filter: Filter
  query: string
  setFilter: (filter: Filter) => void
  setQuery: (query: string) => void
  onToggle: (todo: Todo) => void
  openDialog: (state: DialogState) => void
}

export function TaskList({
  text, todos, completed, busy, filter, query, setFilter, setQuery, onToggle, openDialog,
}: Props) {
  const [sort, setSort] = useState<Sort>('newest')
  const [searchOpen, setSearchOpen] = useState(false)
  const counts = { all: todos.length, completed, active: todos.length - completed }
  const date = new Intl.DateTimeFormat(text.locale, { day: 'numeric', month: 'short', year: 'numeric' })
  const term = query.trim().toLowerCase()

  // Filtering the full list keeps every tab count and the progress bar in sync.
  const visible = todos.filter((todo) => {
    const matches = filter === 'all' || (filter === 'completed' ? todo.isDone : !todo.isDone)
    return matches && todo.title.toLowerCase().includes(term)
  }).sort((a, b) => {
    if (sort === 'name') return a.title.localeCompare(b.title, text.locale)
    const order = Date.parse(a.createdAt) - Date.parse(b.createdAt) || a.id - b.id
    return sort === 'oldest' ? order : -order
  })

  function closeSearch() {
    setQuery('')
    setSearchOpen(false)
  }

  const emptyTitle = term ? text.noResults : !todos.length ? text.empty
    : filter === 'active' ? text.noActive : text.noCompleted

  return (
    <section className="list-panel" aria-label={text.title}>
      <div className="toolbar">
        <div className="tabs">
          {filters.map((key) => (
            <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {text[key]}<span>{counts[key]}</span>
            </button>
          ))}
        </div>
        <div className="tools">
          <button className="icon" title={text.search} aria-label={text.search} aria-expanded={searchOpen}
            onClick={() => searchOpen ? closeSearch() : setSearchOpen(true)}>
            <Search size={19} />
          </button>
          <span className="divider" />
          <label className="sort" title={text.sort}>
            <ArrowUpDown size={17} />
            <span>{text[sort]}</span>
            <ChevronDown size={14} />
            <select aria-label={text.sort} value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              {sorts.map((key) => <option key={key} value={key}>{text[key]}</option>)}
            </select>
          </label>
        </div>
      </div>
      {searchOpen && (
        <div className="search">
          <Search size={18} />
          <input type="text" autoFocus aria-label={text.search} placeholder={text.search}
            value={query} onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') closeSearch() }} />
          <button className="icon" aria-label={text.close} onClick={closeSearch}><X size={18} /></button>
        </div>
      )}
      {!visible.length ? (
        <div className="empty" role="status">
          <img src="/notepad.svg" alt="" width="126" height="96" />
          <h2>{emptyTitle}</h2>
          {term || todos.length > 0 ? (
            <button className="link" onClick={() => { setFilter('all'); closeSearch() }}>{text.showAll}</button>
          ) : <p>{text.hint}</p>}
        </div>
      ) : (
        <ul className="tasks">
          {visible.map((todo) => (
            <li key={todo.id} className={todo.isDone ? 'checked' : ''}>
              <label className="task-label">
                <span className="checkbox">
                  <input type="checkbox" checked={todo.isDone} disabled={busy} onChange={() => onToggle(todo)} />
                  <Check size={15} strokeWidth={3} />
                </span>
                <bdi>{todo.title}</bdi>
              </label>
              <time dateTime={todo.createdAt} title={new Date(todo.createdAt).toLocaleString(text.locale)}>
                {date.format(new Date(todo.createdAt))}
              </time>
              <div className="row-buttons">
                <button className="icon" title={text.edit} aria-label={text.edit} disabled={busy}
                  onClick={() => openDialog({ mode: 'edit', task: todo })}><Pencil size={17} /></button>
                <button className="icon remove" title={text.remove} aria-label={text.remove} disabled={busy}
                  onClick={() => openDialog({ mode: 'delete', task: todo })}><Trash2 size={17} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
