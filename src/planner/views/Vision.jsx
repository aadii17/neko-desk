import { useId, useMemo } from 'react'
import { setNote, usePlanner } from '../store'
import { fmt, plannerYear } from '../dates'
import { goPage } from '../route'
import { PAGE } from '../pages'
import { Block, Page } from '../Page'

/* Page 5, opposite the goals: a word for the year, a note about it, and every deadline (goals and
 * bucket list) laid out by quarter, so the year's shape is in one place. */

const QUARTERS = ['January – March', 'April – June', 'July – September', 'October – December']

export function Vision() {
  const p = usePlanner()
  const year = plannerYear()
  const wordId = useId()
  const wordKey = `word-${year}`
  const noteKey = `year-${year}`

  const byQuarter = useMemo(() => {
    const out = [[], [], [], []]
    const y = String(year)
    for (const g of p.goals) if (g.deadline?.startsWith(y)) out[Math.floor((Number(g.deadline.slice(5, 7)) - 1) / 3)].push({ id: g.id, date: g.deadline, title: g.title, kind: 'Goal', page: PAGE.goals })
    for (const b of p.bucket) if (!b.done && b.targetDate?.startsWith(y)) out[Math.floor((Number(b.targetDate.slice(5, 7)) - 1) / 3)].push({ id: b.id, date: b.targetDate, title: b.title, kind: 'Bucket list', page: PAGE.bucket })
    return out.map((q) => q.sort((a, b) => a.date.localeCompare(b.date)))
  }, [p.goals, p.bucket, year])

  return (
    <Page kicker={String(year)} title="The year ahead">
      <div className="pl-word">
        <label htmlFor={wordId}>My word for {year}</label>
        <input id={wordId} value={p.notes[wordKey] || ''} onChange={(e) => setNote(wordKey, e.target.value)} placeholder="Steady" maxLength={24} autoComplete="off" />
      </div>

      <Block title={`My ${year} in a few words`} className="pl-note">
        <textarea
          className="pl-sticky"
          value={p.notes[noteKey] || ''}
          onChange={(e) => setNote(noteKey, e.target.value)}
          placeholder="A promise, a place to go, who you want to be by December…"
          aria-label={`A note for ${year}`}
          maxLength={600}
          rows={3}
        />
      </Block>

      <Block title="Deadlines by quarter">
        <ol className="pl-quarters">
          {QUARTERS.map((label, i) => (
            <li key={label}>
              <h4>
                <span className="pl-num">Q{i + 1}</span> {label}
              </h4>
              {byQuarter[i].length ? (
                <ul>
                  {byQuarter[i].map((x) => (
                    <li key={x.id}>
                      <button type="button" onClick={() => goPage(x.page)}>
                        <span className="pl-num">{fmt(x.date, { month: 'short', day: 'numeric' })}</span>
                        {x.title}
                        <small>{x.kind}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pl-muted">Nothing due.</p>
              )}
            </li>
          ))}
        </ol>
      </Block>
    </Page>
  )
}
