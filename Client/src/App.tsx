import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertCircle, CircleCheck, CircleDashed, Globe, LoaderCircle, Moon, Plus, RefreshCw, Sun, X } from 'lucide-react'
import { titleLimit, type Todo } from './api'
import { labels, type Language } from './labels'
import { useTodos } from './useTodos'
import { Summary } from './components/Summary'
import { TaskList, type Filter } from './components/TaskList'
import { TaskDialog, type DialogState } from './components/TaskDialog'

export default function App() {
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('language') === 'en' ? 'en' : 'ar')
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [notice, setNotice] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const { todos, status, saving, adding, error, refresh, add, update, remove, clearError } = useTodos()
  const text = labels[language]
  const completed = todos.filter((task) => task.isDone).length
  const ready = status === 'ready'

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.title = `${text.title} · Grove`
    localStorage.setItem('language', language)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [language, text, dark])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2200)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function createTask(event: FormEvent) {
    event.preventDefault()
    if (!draft.trim()) {
      input.current?.focus()
      return
    }
    if (await add(draft.trim())) {
      setDraft('')
      setQuery('')
      setFilter('all')
      setNotice(text.added)
      input.current?.focus()
    }
  }

  async function toggle(task: Todo) {
    if (await update({ ...task, isDone: !task.isDone })) {
      setNotice(task.isDone ? text.reopened : text.finished)
    }
  }

  async function confirm(title: string) {
    if (!dialog) return
    const { mode, task } = dialog
    const success = mode === 'edit'
      ? await update({ ...task, title })
      : await remove(task.id)
    if (success) {
      setDialog(null)
      setNotice(mode === 'edit' ? text.saved : text.deleted)
    }
  }

  return (
    <div className="page">
      <header>
        <div className="brand" dir="ltr"><img src="/grove.svg" width="39" height="39" alt="" />Grove</div>
        <div className="preferences">
          <button className="language" onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>
            <Globe size={17} /> <span lang={language === 'ar' ? 'en' : 'ar'}>{text.language}</span>
          </button>
          <span className="divider" />
          <button className="icon" title={dark ? text.light : text.dark} aria-label={dark ? text.light : text.dark}
            onClick={() => setDark(!dark)}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>
        </div>
      </header>

      <main>
        <Summary text={text} total={todos.length} done={completed} ready={ready} />
        <form className="composer" onSubmit={createTask}>
          <CircleDashed className="dashed" size={23} />
          <input ref={input} maxLength={titleLimit} value={draft} onChange={(e) => setDraft(e.target.value)}
            dir={draft ? 'auto' : undefined} placeholder={text.placeholder} aria-label={text.placeholder}
            readOnly={saving} autoComplete="off" />
          {draft.length > 169 && <small dir="ltr">{draft.length}/{titleLimit}</small>}
          <button className="primary" disabled={!ready || saving} aria-label={text.add}>
            {adding ? <LoaderCircle className="spin" size={20} /> : <Plus size={21} />}
            <span>{text.add}</span>
          </button>
        </form>

        {error && !dialog && (
          <div className="error-banner" role="alert">
            <AlertCircle size={19} /><span>{text[error]}</span>
            <button className="link" onClick={refresh}>{text.refresh}</button>
            <button className="icon" onClick={clearError} aria-label={text.close}><X size={17} /></button>
          </div>
        )}
        {ready ? (
          <TaskList todos={todos} text={text} completed={completed} busy={saving} filter={filter} query={query}
            setFilter={setFilter} setQuery={setQuery} onToggle={toggle}
            openDialog={(state) => { clearError(); setDialog(state) }} />
        ) : (
          <div className="list-panel loading" role="status">
            {status === 'loading' ? <><LoaderCircle className="spin" size={24} />{text.loading}</> : (
              <>
                <AlertCircle size={26} />
                {text.error}
                <button className="outline" onClick={refresh}><RefreshCw size={16} />{text.retry}</button>
              </>
            )}
          </div>
        )}
      </main>

      {dialog && <TaskDialog dialog={dialog} text={text} busy={saving} error={error && text[error]}
        onClose={() => setDialog(null)} onConfirm={confirm} />}
      <div className="notice" role="status">
        {notice && <span><CircleCheck size={18} />{notice}</span>}
      </div>
    </div>
  )
}
