import { useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { add, setCursor, useCursor, usePlanner } from '../store'
import { addDays, fmt, today, weekDays } from '../dates'
import { goPage } from '../route'
import { PAGE } from '../pages'
import { Block, Page } from '../Page'
import { Bar, QuickAdd } from '../ui'
import TaskRow from './TaskRow'

/* Pages 6 and 7: the week, like a paper planner. Monday to Thursday on the left; Friday to Sunday
 * and the week's priorities on the right. */

function useWeek() {
  const p = usePlanner()
  const cursor = useCursor()
  const days = weekDays(cursor)
  const data = useMemo(() => {
    const inWeek = p.tasks.filter((x) => x.date >= days[0] && x.date <= days[6])
    return {
      byDay: Object.fromEntries(days.map((d) => [d, inWeek.filter((x) => x.date === d)])),
      done: inWeek.filter((x) => x.done).length,
      total: inWeek.length,
      priorities: inWeek.filter((x) => x.priority),
    }
  }, [p.tasks, days[0]])
  return { cursor, days, ...data }
}

function Days({ days, byDay }) {
  const t = today()
  return (
    <div className="pl-week">
      {days.map((d) => (
        <section key={d} className={`pl-week-day ${d === t ? 'is-today' : ''}`} aria-label={fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}>
          <button
            type="button"
            className="pl-week-date"
            onClick={() => {
              setCursor(d)
              goPage(PAGE.day)
            }}
            aria-label={`Open ${fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}`}
          >
            <strong className="pl-num">{Number(d.slice(8))}</strong>
            <span>{fmt(d, { weekday: 'short' })}</span>
          </button>
          <div className="pl-week-body">
            {byDay[d].length > 0 && (
              <ul className="pl-list">
                {byDay[d].map((x) => (
                  <TaskRow key={x.id} task={x} />
                ))}
              </ul>
            )}
            <QuickAdd placeholder="Add a task" label={`Add a task on ${fmt(d, { weekday: 'long' })}`} onAdd={(title) => add('tasks', { date: d, title, done: false, priority: false })} />
          </div>
        </section>
      ))}
    </div>
  )
}

export function WeekA() {
  const { cursor, days, byDay } = useWeek()
  return (
    <Page
      kicker="Week"
      title={`${fmt(days[0], { month: 'short', day: 'numeric' })} – ${fmt(days[6], { month: days[0].slice(5, 7) === days[6].slice(5, 7) ? undefined : 'short', day: 'numeric' })}`}
      fill
      actions={
        <div className="pl-stepper">
          <button type="button" className="pl-icon-btn" onClick={() => setCursor(addDays(cursor, -7))} aria-label="Previous week">
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="pl-btn pl-btn-sm" onClick={() => setCursor(today())}>This week</button>
          <button type="button" className="pl-icon-btn" onClick={() => setCursor(addDays(cursor, 7))} aria-label="Next week">
            <ChevronRight size={16} />
          </button>
        </div>
      }
    >
      <Days days={days.slice(0, 4)} byDay={byDay} />
    </Page>
  )
}

export function WeekB() {
  const { days, byDay, done, total, priorities } = useWeek()
  return (
    <Page kicker={fmt(days[0], { year: 'numeric' })} title="Weekend and priorities" fill>
      <Days days={days.slice(4)} byDay={byDay} />
      <Block title="Priorities" className="pl-priorities" action={<span className="pl-muted pl-num">{done}/{total} done</span>}>
        <Bar value={total ? done / total : 0} />
        {priorities.length ? (
          <ul className="pl-list">
            {priorities.map((x) => (
              <TaskRow key={x.id} task={x} />
            ))}
          </ul>
        ) : (
          <p className="pl-muted">Flag a task to make it a priority.</p>
        )}
      </Block>
    </Page>
  )
}
