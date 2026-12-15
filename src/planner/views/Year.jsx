import { useMemo } from 'react'
import { setCursor, usePlanner } from '../store'
import { WEEKDAYS_SUN, fmt, inRange, monthGrid, plannerYear, today } from '../dates'
import { goPage } from '../route'
import { PAGE } from '../pages'
import { Block, Page } from '../Page'
import { SpecialDays } from './Specials'

/* Pages 2 and 3: the planner's year at a glance. January to June on the left, with the birthdays
 * and special days that come back every year; July to December on the right, with the year's
 * important dates. A dated planner: these pages are always its own year. */

const openDay = (d) => {
  setCursor(d)
  goPage(PAGE.day)
}

// a mark on each day with plans: the first event's colour, or yellow for a special day
function useMarks(year) {
  const p = usePlanner()
  return useMemo(() => {
    const m = {}
    const y = String(year)
    for (const e of p.events) {
      if (!e.date.startsWith(y) && !(e.endDate || '').startsWith(y)) continue
      for (let i = 0; i < 12; i++) for (const d of monthGrid(year, i)) if (d && !m[d] && inRange(d, e.date, e.endDate)) m[d] = e.color
    }
    for (const s of p.specials) if (!m[`${y}-${s.md}`]) m[`${y}-${s.md}`] = 'yellow'
    return m
  }, [p.events, p.specials, year])
}

function Months({ year, from }) {
  const marks = useMarks(year)
  const t = today()
  return (
    <div className="pl-year">
      {Array.from({ length: 6 }, (_, i) => from + i).map((m) => (
        <section key={m} className="pl-mini" aria-label={new Date(year, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}>
          <h3>{new Date(year, m, 1).toLocaleDateString('en-US', { month: 'long' })}</h3>
          <div className="pl-mini-grid">
            {WEEKDAYS_SUN.map((w) => (
              <span key={w} className="pl-mini-wd" aria-hidden>
                {w[0]}
              </span>
            ))}
            {monthGrid(year, m).map((d, i) =>
              d ? (
                <button
                  key={d}
                  type="button"
                  className={`pl-mini-day ${d === t ? 'is-today' : ''} ${marks[d] ? `has-mark c-${marks[d]}` : ''}`}
                  onClick={() => openDay(d)}
                  aria-label={fmt(d, { weekday: 'long', month: 'long', day: 'numeric' }) + (marks[d] ? ', has plans' : '')}
                >
                  {Number(d.slice(8))}
                </button>
              ) : (
                <span key={`e${i}`} />
              ),
            )}
          </div>
        </section>
      ))}
    </div>
  )
}

export function YearA() {
  const year = plannerYear()
  return (
    <Page kicker="Year at a glance" title={`${year} plan`}>
      <Months year={year} from={0} />
      <SpecialDays year={year} />
    </Page>
  )
}

export function YearB() {
  const p = usePlanner()
  const year = plannerYear()
  const dates = useMemo(
    () => p.events.filter((e) => e.date.startsWith(String(year)) && !e.start).sort((a, b) => a.date.localeCompare(b.date)),
    [p.events, year],
  )
  return (
    <Page kicker={String(year)} title="July to December">
      <Months year={year} from={6} />
      <Block title="Important dates">
        {dates.length ? (
          <ul className="pl-dates">
            {dates.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => openDay(e.date)}>
                  <span className={`pl-dot c-${e.color}`} />
                  <span className="pl-num">{fmt(e.date, { month: 'short', day: 'numeric' })}</span>
                  <span>{e.title}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pl-muted">Trips, deadlines and other one-off days added on the month pages show up here.</p>
        )}
      </Block>
    </Page>
  )
}
