import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { add, setCursor, setNote, toggleHabit, useCursor, usePlanner } from '../store'
import { addDays, fmt, inRange, pad, parse, stampDate, toMinutes, today } from '../dates'
import { Block, Page } from '../Page'
import { QuickAdd } from '../ui'
import { Barcode, Tape, hash } from '../kit'
import EventDialog from './EventDialog'
import TaskRow from './TaskRow'
import { SpecialIcon, specialsOn } from './Specials'

/* Pages 12 and 13: one day. The schedule on the left. On the right, the day's list printed like a till
 * receipt and taped to the page (tick things off in red pen), the habits on a punch card, and a note. */

const FIRST = 7 // the schedule runs 7 AM to 10 PM
const LAST = 22
const HOUR = 46 // px per hour

const label = (h) => `${((h + 11) % 12) + 1} ${h < 12 ? 'AM' : 'PM'}`

export function DayA() {
  const p = usePlanner()
  const cursor = useCursor()
  const t = today()
  const [draft, setDraft] = useState(null)

  const { timed, allDay } = useMemo(() => {
    const evs = p.events.filter((e) => inRange(cursor, e.date, e.endDate))
    return { timed: evs.filter((e) => e.start && e.date === cursor), allDay: evs.filter((e) => !e.start) }
  }, [p.events, cursor])

  const hours = Array.from({ length: LAST - FIRST }, (_, i) => FIRST + i)
  const nowMin = cursor === t ? new Date().getHours() * 60 + new Date().getMinutes() : null

  return (
    <Page
      kicker={cursor === t ? 'Today' : fmt(cursor, { weekday: 'long' })}
      title={fmt(cursor, { weekday: cursor === t ? 'long' : undefined, month: 'long', day: 'numeric' })}
      actions={
        <div className="pl-stepper">
          <button type="button" className="pl-icon-btn" onClick={() => setCursor(addDays(cursor, -1))} aria-label="Previous day">
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="pl-btn pl-btn-sm" onClick={() => setCursor(t)}>Today</button>
          <button type="button" className="pl-icon-btn" onClick={() => setCursor(addDays(cursor, 1))} aria-label="Next day">
            <ChevronRight size={16} />
          </button>
          <button type="button" className="pl-btn pl-btn-primary pl-btn-sm" onClick={() => setDraft({ date: cursor, start: '09:00', end: '10:00', color: 'lavender' })}>
            <Plus size={14} /> Block
          </button>
        </div>
      }
    >
      <section className="pl-schedule" aria-label="Schedule">
        {allDay.length + specialsOn(p.specials, cursor).length > 0 && (
          <div className="pl-allday">
            {specialsOn(p.specials, cursor).map((s) => (
              <span key={s.id} className="pl-pill pl-pill-special c-yellow">
                <SpecialIcon kind={s.kind} size={11} /> {s.title}
              </span>
            ))}
            {allDay.map((e) => (
              <button key={e.id} type="button" className={`pl-pill c-${e.color}`} onClick={() => setDraft(e)}>
                {e.title}
              </button>
            ))}
          </div>
        )}
        <div className="pl-hours" style={{ height: hours.length * HOUR }}>
          {hours.map((h, i) => (
            <button
              key={h}
              type="button"
              className="pl-hour"
              style={{ top: i * HOUR, height: HOUR }}
              onClick={() => setDraft({ date: cursor, start: `${pad(h)}:00`, end: `${pad(h + 1)}:00`, color: 'lavender' })}
              aria-label={`Add a block at ${label(h)}`}
            >
              <span>{label(h)}</span>
            </button>
          ))}
          {timed.map((e) => {
            const top = ((toMinutes(e.start) - FIRST * 60) / 60) * HOUR
            const h = Math.max(22, ((toMinutes(e.end) - toMinutes(e.start)) / 60) * HOUR - 3)
            return (
              <button key={e.id} type="button" className={`pl-block c-${e.color}`} style={{ top: Math.max(0, top), height: h }} onClick={() => setDraft(e)}>
                <strong>{e.title}</strong>
                <span className="pl-num">
                  {e.start} – {e.end}
                </span>
              </button>
            )
          })}
          {nowMin !== null && nowMin >= FIRST * 60 && nowMin <= LAST * 60 && (
            <div className="pl-now" style={{ top: ((nowMin - FIRST * 60) / 60) * HOUR }} aria-hidden />
          )}
        </div>
        {timed.length === 0 && <p className="pl-muted pl-schedule-empty">Nothing scheduled. Click an hour to add a block.</p>}
      </section>
      {/* new blocks come with times; all-day events opened from here stay all-day */}
      <EventDialog draft={draft} onClose={() => setDraft(null)} />
    </Page>
  )
}

export function DayB() {
  const p = usePlanner()
  const cursor = useCursor()
  const t = today()
  const tasks = p.tasks.filter((x) => x.date === cursor)
  const done = tasks.filter((x) => x.done).length
  const d = parse(cursor)
  const no = Math.round((d - new Date(d.getFullYear(), 0, 1)) / 864e5) + 1 // the day of the year

  return (
    <Page className="dy dy-list">
      <div className="dy-receipt">
        <Tape seed={hash(cursor)} className="dy-tape" />
        <header className="dy-receipt-head">
          <span className="dy-shop">Chapter</span>
          <span>
            {cursor === t ? 'Today’s list' : 'The day’s list'} · No. {no}
          </span>
          <span className="dy-line">
            <span>{fmt(cursor, { weekday: 'long' })}</span>
            <span>{stampDate(cursor)}</span>
          </span>
        </header>
        <hr className="dy-cut" />
        {tasks.length > 0 ? (
          <ul className="pl-list">
            {tasks.map((x) => (
              <TaskRow key={x.id} task={x} />
            ))}
          </ul>
        ) : (
          <p className="dy-none">Nothing on the list yet.</p>
        )}
        <QuickAdd placeholder="+ Add an item" label="Add a task" onAdd={(title) => add('tasks', { date: cursor, title, done: false, priority: false })} />
        <hr className="dy-cut" />
        <dl className="dy-totals pl-num">
          <dt>Items</dt>
          <dd>{tasks.length}</dd>
          <dt>Done</dt>
          <dd>{done}</dd>
          <dt>Still to do</dt>
          <dd>{tasks.length - done}</dd>
        </dl>
        <Barcode value={cursor} />
        <p className="dy-thanks">{tasks.length && done === tasks.length ? 'All done. Good day.' : 'Thank you · see you tomorrow'}</p>
      </div>

      {p.habits.length > 0 && (
        <section className="dy-punch" aria-label="Habits">
          <header>
            <span>Habit card</span>
            <span>Punch when done</span>
          </header>
          <ul className="dy-holes">
            {p.habits.map((h) => {
              const on = !!h.log[cursor]
              return (
                <li key={h.id}>
                  <button type="button" className="dy-hole" aria-pressed={on} disabled={cursor > t} onClick={() => toggleHabit(h.id, cursor)}>
                    <span aria-hidden />
                    {h.name}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <Block title="Notes" className="pl-note">
        <textarea
          className="pl-sticky"
          value={p.notes[cursor] || ''}
          onChange={(e) => setNote(cursor, e.target.value)}
          placeholder="A thought for the day…"
          aria-label="Notes for this day"
          maxLength={2000}
          rows={4}
        />
      </Block>
    </Page>
  )
}