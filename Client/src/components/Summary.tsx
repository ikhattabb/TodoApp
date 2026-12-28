import { CalendarDays } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Labels } from '../labels'

interface Props {
  text: Labels
  total: number
  done: number
  ready: boolean
}

export function Summary({ text, total, done, ready }: Props) {
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  const date = today.toLocaleDateString(text.locale, { dateStyle: 'full' })
  const percent = total ? Math.round(done * 100 / total) : 0
  return (
    <section className="summary" aria-labelledby="title">
      <div className="landscape" aria-hidden="true" />
      <div className="summary-content">
        <div className="date"><CalendarDays size={17} />{date}</div>
        <h1 id="title">{text.title}</h1>
        <div className="progress">
          <div className="progress-caption">
            <span>{ready ? text.progress(done, total) : '—'}</span>
            <b dir="ltr">{ready ? `${percent}%` : '—'}</b>
          </div>
          <div className="track" aria-hidden="true">
            <div style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>
    </section>
  )
}
