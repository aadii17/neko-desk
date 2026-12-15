import { useLayoutEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Sprout, Trash } from 'lucide-react'
import { add, habitStreak, remove, setCursor, toggleHabit, useCursor, usePlanner } from '../store'
import { addMonths, daysIn, iso, parse, today } from '../dates'
import { Page } from '../Page'
import { Empty, QuickAdd } from '../ui'

/* Page 8: the month's habit tracker, as in a bullet journal: a row for each day of the month, a
 * column for each habit, a box to fill in where they meet. The month is the one the month pages
 * are showing. */

export function Habits() {
  const p = usePlanner()
  const cursor = useCursor()
  const t = today()
  const d = parse(cursor)
  const y = d.getFullYear()
  const m = d.getMonth()
  const days = Array.from({ length: daysIn(y, m) }, (_, i) => iso(new Date(y, m, i + 1)))
  const wrap = useRef(null)
  const shown = `${y}-${m}`

  // a month is taller than a small page: open it scrolled so today's row is in view
  useLayoutEffect(() => {
    const el = wrap.current
    const row = el?.querySelector('tr.is-today')
    el && (el.scrollTop = row ? row.offsetTop - el.clientHeight / 2 : 0)
  }, [shown, p.habits.length > 0])

  return (
    <Page
      kicker={d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
      title="Habit tracker"
      fill
      actions={
        <div className="pl-stepper">
          <button type="button" className="pl-icon-btn" onClick={() => setCursor(addMonths(cursor, -1))} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="pl-icon-btn" onClick={() => setCursor(addMonths(cursor, 1))} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      }
    >
      {p.habits.length ? (
        <div className="pl-hgrid-wrap" ref={wrap}>
          <table className="pl-hgrid">
            <thead>
              <tr>
                <th scope="col">
                  <span className="pl-sr">Day</span>
                </th>
                {p.habits.map((h) => (
                  <th key={h.id} scope="col" title={h.name}>
                    <span className="pl-hgrid-name">{h.name}</span>
                    <button type="button" className="pl-icon-btn pl-row-del" aria-label={`Delete habit “${h.name}”`} onClick={() => remove('habits', h.id)}>
                      <Trash size={11} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day) => {
                const wd = parse(day).getDay()
                return (
                  <tr key={day} className={`${day === t ? 'is-today' : ''} ${wd === 0 || wd === 6 ? 'is-weekend' : ''}`}>
                    <th scope="row" className="pl-num">
                      {Number(day.slice(8))}
                      <small>{'SMTWTFS'[wd]}</small>
                    </th>
                    {p.habits.map((h) => {
                      const on = !!h.log[day]
                      return (
                        <td key={h.id}>
                          <button
                            type="button"
                            className={`pl-hbox ${on ? 'is-on' : ''}`}
                            aria-pressed={on}
                            disabled={day > t}
                            aria-label={`${h.name}, ${parse(day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`}
                            onClick={() => toggleHabit(h.id, day)}
                          />
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">
                  <span className="pl-sr">Days done</span>
                </th>
                {p.habits.map((h) => (
                  <td key={h.id} className="pl-num" title={`Streak: ${habitStreak(h, t)} days`}>
                    {days.filter((day) => h.log[day]).length}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <Empty icon={Sprout} title="No habits yet">
          Start with one small thing you want to do every day.
        </Empty>
      )}
      <div className="pl-add-row">
        <QuickAdd placeholder="Add a habit, like “Read 10 pages”" onAdd={(name) => add('habits', { name, log: {} })} />
      </div>
    </Page>
  )
}
