import { useId, useMemo } from 'react'
import { setField, usePlanner } from '../store'
import { fmt, greeting, plannerYear, today } from '../dates'
import { goPage } from '../route'
import { CONTENTS, PAGE } from '../pages'
import { Block, Page } from '../Page'

/* The front of the book: its cover, the bookplate inside the cover (page 0) and the contents (page 1).
 * The cover is bookcloth with the name blind-stamped into it, and a label stuck on, the kind a
 * school exercise book has, with your name written on it (from the bookplate). */

export function Cover() {
  const p = usePlanner()
  return (
    <span className="pg-cover">
      <span className="pg-cover-mark">Chapter</span>
      <span className="pg-cover-year">{plannerYear()}</span>
      <span className="pg-cover-label">
        <span className="pg-cover-label-top">A planner &amp; journal</span>
        <span className="pg-cover-field">
          <span>Name</span>
          <b>{p.profile.name.trim()}</b>
        </span>
        <span className="pg-cover-field">
          <span>Year</span>
          <b className="is-typed">{plannerYear()}</b>
        </span>
      </span>
      <span className="pg-cover-line">Your plans, your progress, your memories.</span>
    </span>
  )
}

export function Bookplate() {
  const p = usePlanner()
  const id = useId()
  return (
    <div className="pg-endpaper">
      <div className="pg-plate">
        <span className="pg-plate-mark">Chapter</span>
        <label className="pg-plate-label" htmlFor={id}>
          This book belongs to
        </label>
        <input
          id={id}
          className="pg-plate-name"
          value={p.profile.name}
          maxLength={40}
          placeholder="Write your name"
          autoComplete="name"
          onChange={(e) => setField('profile', { ...p.profile, name: e.target.value })}
        />
        <span className="pg-plate-year">{plannerYear()}</span>
      </div>
    </div>
  )
}
export function Contents() {
  const p = usePlanner()
  const t = today()
  const name = p.profile.name.trim()

  const d = useMemo(() => {
    const tasks = p.tasks.filter((x) => x.date === t)
    const next = p.events.filter((e) => (e.endDate || e.date) >= t && !(e.date === t && e.start)).sort((a, b) => a.date.localeCompare(b.date))[0]
    return {
      tasks: tasks.length,
      tasksDone: tasks.filter((x) => x.done).length,
      habits: p.habits.length,
      habitsDone: p.habits.filter((h) => h.log[t]).length,
      next,
      wrote: p.journal.some((e) => e.date === t),
    }
  }, [p, t])

  return (
    <Page kicker={`${plannerYear()} planner`} title="Contents">
      <ol className="pl-toc">
        {CONTENTS.map((s) => (
          <li key={s.label} className={s.sub ? 'is-sub' : ''}>
            <button type="button" onClick={() => goPage(s.page)}>
              <span className={`pl-toc-dot c-${s.color}`} aria-hidden />
              <span className="pl-toc-label">{s.label}</span>
              <span className="pl-toc-leader" aria-hidden />
              <span className="pl-toc-page pl-num">{s.page}</span>
            </button>
          </li>
        ))}
      </ol>

      <Block title={`${greeting()}${name ? `, ${name}` : ''}`} className="pl-today">
        <p className="pl-muted">{fmt(t, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        <ul className="pl-today-list">
          <li>
            <button type="button" onClick={() => goPage(PAGE.day)}>
              <span className="pl-num">{d.tasks ? `${d.tasksDone}/${d.tasks}` : '0'}</span>
              {d.tasks ? 'tasks done today' : 'tasks today: add one'}
            </button>
          </li>
          {d.habits > 0 && (
            <li>
              <button type="button" onClick={() => goPage(PAGE.habits)}>
                <span className="pl-num">
                  {d.habitsDone}/{d.habits}
                </span>
                habits ticked off
              </button>
            </li>
          )}
          {d.next && (
            <li>
              <button type="button" onClick={() => goPage(PAGE.month)}>
                <span className="pl-num">{fmt(d.next.date, { month: 'short', day: 'numeric' })}</span>
                {d.next.title}
              </button>
            </li>
          )}
          <li>
            <button type="button" onClick={() => goPage(PAGE.journal)}>
              <span aria-hidden>{d.wrote ? '✓' : '✎'}</span>
              {d.wrote ? 'You wrote in your journal today' : 'Write today’s journal entry'}
            </button>
          </li>
        </ul>
      </Block>
    </Page>
  )
}
