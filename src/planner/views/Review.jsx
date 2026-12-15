import { useMemo } from 'react'
import { goalProgress, setCursor, useCursor, usePlanner } from '../store'
import { daysIn, monthKey, parse, plannerYear, today } from '../dates'
import { goPage } from '../route'
import { PAGE } from '../pages'
import { Block, Page, Prompt } from '../Page'

/* Looking back. Page 9 closes each month: what the planner saw, then a few questions to answer.
 * Pages 20 and 21 close the year the same way, and gather each month's wins, so the monthly
 * reviews add up to the yearly one. */

const Stats = ({ items }) => (
  <dl className="pl-stats" style={{ '--cols': items.length > 4 ? 3 : items.length }}>
    {items.map(([value, label]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd className="pl-num">{value}</dd>
      </div>
    ))}
  </dl>
)

export function MonthReview() {
  const p = usePlanner()
  const cursor = useCursor()
  const key = monthKey(cursor)
  const name = parse(cursor).toLocaleDateString('en-US', { month: 'long' })

  const stats = useMemo(() => {
    const t = today()
    const tasks = p.tasks.filter((x) => monthKey(x.date) === key)
    // habits: of the days so far this month, how many boxes were filled
    const d = parse(`${key}-01`)
    const total = daysIn(d.getFullYear(), d.getMonth())
    const elapsed = key < monthKey(t) ? total : key === monthKey(t) ? Number(t.slice(8)) : 0
    const logged = p.habits.reduce((n, h) => n + Object.keys(h.log).filter((x) => monthKey(x) === key).length, 0)
    const possible = p.habits.length * elapsed
    return [
      [tasks.length ? `${tasks.filter((x) => x.done).length}/${tasks.length}` : '–', 'Tasks done'],
      [possible ? `${Math.round((logged / possible) * 100)}%` : '–', 'Habits kept'],
      [p.journal.filter((e) => monthKey(e.date) === key).length, 'Journal entries'],
      [p.events.filter((e) => monthKey(e.date) === key).length, 'Plans'],
    ]
  }, [p, key])

  const k = (q) => `review:${key}:${q}`
  return (
    <Page kicker={parse(cursor).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} title="Month in review">
      <Stats items={stats} />
      <div className="pl-prompts">
        <Prompt label={`Wins in ${name}`} k={k('wins')} placeholder="Big or small…" />
        <Prompt label="What didn’t go to plan" k={k('missed')} />
        <Prompt label="What I learned" k={k('lessons')} />
        <Prompt label="Grateful for" k={k('grateful')} />
        <Prompt label="Next month, I will…" k={k('next')} />
      </div>
    </Page>
  )
}

export function YearReviewA() {
  const p = usePlanner()
  const cursor = useCursor()
  const year = plannerYear()
  const y = String(year)

  const stats = useMemo(() => {
    const goals = p.goals.filter((g) => !g.deadline || g.deadline.startsWith(y))
    return [
      [p.tasks.filter((x) => x.done && x.date.startsWith(y)).length, 'Tasks done'],
      [p.habits.reduce((n, h) => n + Object.keys(h.log).filter((x) => x.startsWith(y)).length, 0), 'Habit check-ins'],
      [p.journal.filter((e) => e.date.startsWith(y)).length, 'Journal entries'],
      [goals.length ? `${goals.filter((g) => goalProgress(g) >= 1).length}/${goals.length}` : '–', 'Goals reached'],
      [p.bucket.length ? `${p.bucket.filter((b) => b.done).length}/${p.bucket.length}` : '–', 'Bucket list'],
      [p.events.filter((e) => e.date.startsWith(y)).length, 'Plans made'],
    ]
  }, [p, y])

  const openMonth = (m) => {
    setCursor(`${y}-${String(m + 1).padStart(2, '0')}-01`)
    goPage(PAGE.review)
  }

  return (
    <Page kicker={`${year} in review`} title="The year in numbers">
      <Stats items={stats} />
      <Block title="Month by month">
        <ol className="pl-months">
          {Array.from({ length: 12 }, (_, m) => {
            const key = `${y}-${String(m + 1).padStart(2, '0')}`
            const wins = (p.notes[`review:${key}:wins`] || '').trim().split('\n')[0]
            return (
              <li key={key}>
                <button type="button" onClick={() => openMonth(m)} aria-current={monthKey(cursor) === key ? 'true' : undefined}>
                  <span className="pl-months-name">{new Date(year, m, 1).toLocaleDateString('en-US', { month: 'short' })}</span>
                  <span className={wins ? 'pl-months-wins' : 'pl-muted'}>{wins || 'Review this month'}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </Block>
    </Page>
  )
}

export function YearReviewB() {
  const year = plannerYear()
  const k = (q) => `review:${year}:${q}`
  return (
    <Page kicker={`${year} in review`} title="Looking back">
      <div className="pl-prompts">
        <Prompt label="Best moments" k={k('best')} rows={3} />
        <Prompt label="What I’m proud of" k={k('proud')} />
        <Prompt label="What I learned" k={k('learned')} />
        <Prompt label={`What I’ll leave in ${year}`} k={k('leave')} />
        <Prompt label={`What I’ll carry into ${year + 1}`} k={k('carry')} />
      </div>
    </Page>
  )
}
