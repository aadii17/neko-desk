import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { setCursor, setNote, useCursor, usePlanner } from '../store'
import { WEEKDAYS_SUN, addMonths, fmt, inRange, monthGrid, monthKey, parse, today } from '../dates'
import { goPage } from '../route'
import { PAGE } from '../pages'
import { Block, Page } from '../Page'
import EventDialog from './EventDialog'
import { SpecialIcon, specialsOn } from './Specials'

/* Pages 4 and 5: the month. The calendar on the left; on the right, what's planned this month
 * and a note for it. */

const monthName = (cursor) => parse(cursor).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

export function MonthA() {
  const p = usePlanner()
  const cursor = useCursor()
  const t = today()
  const d = parse(cursor)
  const cells = monthGrid(d.getFullYear(), d.getMonth())
  const [draft, setDraft] = useState(null)

  const byDay = useMemo(() => {
    const out = {}
    for (const c of cells) if (c) out[c] = p.events.filter((e) => inRange(c, e.date, e.endDate)).sort((a, b) => (a.start || '').localeCompare(b.start || ''))
    return out
  }, [p.events, cells.join()])

  const tasksDue = useMemo(() => {
    const out = {}
    for (const x of p.tasks) if (monthKey(x.date) === monthKey(cursor)) out[x.date] = (out[x.date] || 0) + 1
    return out
  }, [p.tasks, cursor])

  return (
    <Page
      kicker="Month"
      title={monthName(cursor)}
      fill
      actions={
        <div className="pl-stepper">
          <button type="button" className="pl-icon-btn" onClick={() => setCursor(addMonths(cursor, -1))} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="pl-btn pl-btn-sm" onClick={() => setCursor(t)}>Today</button>
          <button type="button" className="pl-icon-btn" onClick={() => setCursor(addMonths(cursor, 1))} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      }
    >
      <div className="pl-month" style={{ '--rows': cells.length / 7 }}>
        {WEEKDAYS_SUN.map((w) => (
          <div key={w} className="pl-month-wd" aria-hidden>
            {w}
          </div>
        ))}
        {cells.map((c, i) =>
          c ? (
            <div key={c} className={`pl-month-day ${c === t ? 'is-today' : ''}`}>
              <button
                type="button"
                className="pl-month-num"
                onClick={() => {
                  setCursor(c)
                  goPage(PAGE.day)
                }}
                aria-label={`Open ${fmt(c, { weekday: 'long', month: 'long', day: 'numeric' })}`}
              >
                {Number(c.slice(8))}
              </button>
              <div className="pl-month-events">
                {specialsOn(p.specials, c).map((s) => (
                  <span key={s.id} className="pl-pill pl-pill-special c-yellow" title={s.title}>
                    <SpecialIcon kind={s.kind} size={9} /> {s.title}
                  </span>
                ))}
                {byDay[c].slice(0, 2).map((e) => (
                  <button key={e.id} type="button" className={`pl-pill c-${e.color}`} onClick={() => setDraft(e)} title={e.title}>
                    {e.title}
                  </button>
                ))}
                {byDay[c].length > 2 && <span className="pl-more">+{byDay[c].length - 2}</span>}
                {tasksDue[c] > 0 && <span className="pl-more pl-month-tasks">{tasksDue[c]} task{tasksDue[c] > 1 ? 's' : ''}</span>}
              </div>
              <button type="button" className="pl-month-add" onClick={() => setDraft({ date: c })} aria-label={`Add an event on ${fmt(c, { month: 'long', day: 'numeric' })}`}>
                <Plus size={12} />
              </button>
            </div>
          ) : (
            <div key={`e${i}`} className="pl-month-day is-out" aria-hidden />
          ),
        )}
      </div>
      <EventDialog draft={draft} onClose={() => setDraft(null)} />
    </Page>
  )
}

export function MonthB() {
  const p = usePlanner()
  const cursor = useCursor()
  const key = monthKey(cursor)
  const [draft, setDraft] = useState(null)
  const plans = useMemo(
    () =>
      p.events
        .filter((e) => monthKey(e.date) === key || monthKey(e.endDate || e.date) === key)
        .sort((a, b) => a.date.localeCompare(b.date) || (a.start || '').localeCompare(b.start || '')),
    [p.events, key],
  )
  const tasks = p.tasks.filter((x) => monthKey(x.date) === key)
  const specials = p.specials.filter((s) => s.md.slice(0, 2) === key.slice(5)).sort((a, b) => a.md.localeCompare(b.md))
  const done = tasks.filter((x) => x.done).length

  return (
    <Page
      kicker={monthName(cursor)}
      title="This month"
      actions={
        <button type="button" className="pl-btn pl-btn-primary pl-btn-sm" onClick={() => setDraft({ date: cursor })}>
          <Plus size={14} /> Event
        </button>
      }
    >
      <Block title="Plans">
        {plans.length ? (
          <ul className="pl-agenda">
            {plans.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => setDraft(e)}>
                  <span className="pl-agenda-date pl-num">
                    {fmt(e.date, { day: 'numeric' })}
                    <small>{fmt(e.date, { weekday: 'short' })}</small>
                  </span>
                  <span className={`pl-agenda-bar c-${e.color}`} aria-hidden />
                  <span className="pl-agenda-text">
                    {e.title}
                    <small>
                      {e.start ? `${e.start} – ${e.end}` : e.endDate ? `until ${fmt(e.endDate, { month: 'short', day: 'numeric' })}` : 'All day'}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pl-muted">Nothing planned yet. Add an event, or click a day in the calendar.</p>
        )}
      </Block>

      {specials.length > 0 && (
        <Block title="Special days">
          <ul className="pl-specials">
            {specials.map((s) => (
              <li key={s.id}>
                <span className="pl-num pl-specials-date">{fmt(`-`, { month: 'short', day: 'numeric' })}</span>
                <SpecialIcon kind={s.kind} />
                <span className="pl-specials-title">{s.title}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      <Block title="Tasks">
        <p className="pl-muted">
          {tasks.length ? `${done} of ${tasks.length} done this month` : 'No tasks this month yet.'}{' '}
          <button type="button" className="pl-text-link" onClick={() => goPage(PAGE.week)}>
            Open the week →
          </button>
        </p>
      </Block>

      <Block title="Notes" className="pl-note">
        <textarea
          className="pl-sticky"
          value={p.notes[key] || ''}
          onChange={(e) => setNote(key, e.target.value)}
          placeholder="What this month is about…"
          aria-label={`Notes for ${monthName(cursor)}`}
          maxLength={2000}
          rows={4}
        />
      </Block>

      <EventDialog draft={draft} onClose={() => setDraft(null)} />
    </Page>
  )
}
