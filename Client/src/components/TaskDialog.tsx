import { useEffect, useRef, useState, type FormEvent } from 'react'
import { LoaderCircle, Pencil, Trash2, X } from 'lucide-react'
import { titleLimit, type Todo } from '../api'
import type { Labels } from '../labels'

export type DialogState = { mode: 'edit' | 'delete', task: Todo }

interface Props {
  dialog: DialogState
  text: Labels
  busy: boolean
  error: string | null
  onClose: () => void
  onConfirm: (title: string) => void
}

export function TaskDialog({ dialog, text, busy, error, onClose, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(dialog.task.title)
  const editing = dialog.mode === 'edit'

  useEffect(() => {
    const element = ref.current!
    element.showModal()
    element.querySelector('input')?.select()
    return () => element.close()
  }, [])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!busy && (!editing || draft.trim())) onConfirm(draft.trim())
  }

  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onCancel={(e) => {
      e.preventDefault()
      if (!busy) onClose()
    }}>
      <form onSubmit={submit}>
        <div className="dialog-heading">
          {editing ? <Pencil size={20} /> : <Trash2 className="red" size={20} />}
          <h2 id="dialog-title">{editing ? text.edit : text.confirm}</h2>
          <button type="button" className="icon" aria-label={text.close} disabled={busy} onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {editing ? (
          <input className="edit-input" value={draft} dir="auto" maxLength={titleLimit}
            onChange={(e) => setDraft(e.target.value)} aria-label={text.edit} disabled={busy} required />
        ) : (
          <p className="delete-title"><bdi>{dialog.task.title}</bdi></p>
        )}
        {error && <p className="red" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="outline" type="button" disabled={busy} onClick={onClose}>{text.cancel}</button>
          <button className={editing ? 'primary' : 'primary danger'} disabled={busy || (editing && !draft.trim())}>
            {busy && <LoaderCircle className="spin" size={18} />}
            {editing ? text.save : text.delete}
          </button>
        </div>
      </form>
    </dialog>
  )
}
