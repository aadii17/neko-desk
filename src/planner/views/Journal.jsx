import { useMemo, useRef, useState } from 'react'
import { Trash, X } from 'lucide-react'
import { add, patch, remove, setOpenEntry, useOpenEntry, usePlanner } from '../store'
import { fmt, stampDate, today } from '../dates'
import { goPage } from '../route'
import { PAGE } from '../pages'
import { Page, usePageInfo } from '../Page'
import { downscaleImage } from '../ui'
import { INKS, Ring, Stamp, Tape, WEATHER, WeatherIcon, hash, rng } from '../kit'

/* Pages 14 and 15: the journal, kept the way a paper one is.
 *
 * Page 14 is the day's page: the date rubber-stamped at the top, the title written large with a
 * highlighter run under it, the weather circled, and the day's photo stuck in with tape or photo
 * corners (or, until there is one, four corners waiting for it). Page 15 is for writing, on the
 * ruled lines of an exercise book; the other entries are listed on a library card in a pocket at
 * the foot of the page. Each entry is laid out a little differently: its seed picks the stamp's
 * ink and tilt, tape or corners, and where the photo sits. */

const byDate = (journal) => [...journal].sort((a, b) => b.date.localeCompare(a.date))
const seedOf = (e) => e.scene ?? hash(e.id)
// entries from before the inks kept a paper colour; each maps to the nearest ink
const OLD_TONES = { sea: 'teal', brick: 'red', clay: 'orange', forest: 'green', sky: 'blue', kraft: 'federal' }
const ENTRY_INKS = ['teal', 'red', 'blue', 'orange', 'green', 'purple']
const inkOf = (e) => OLD_TONES[e.tone] || ENTRY_INKS[seedOf(e) % ENTRY_INKS.length]

function useShownEntry() {
  const p = usePlanner()
  const openId = useOpenEntry()
  return p.journal.find((e) => e.id === openId) || byDate(p.journal)[0] || null
}

// an entry's number: the first one written is No. 1
function useNumbers() {
  const p = usePlanner()
  return useMemo(() => new Map([...p.journal].sort((a, b) => a.date.localeCompare(b.date)).map((e, i) => [e.id, i + 1])), [p.journal])
}

// leaving an entry nothing was written in throws it away
function select(id, current) {
  if (current && current.id !== id && !current.title.trim() && !current.body.trim() && !current.image) remove('journal', current.id)
  setOpenEntry(id)
}

function startEntry(current, spread) {
  select(null, current)
  const rec = add('journal', { date: today(), title: '', body: '', tags: [], scene: Math.floor(Math.random() * 1000) })
  setOpenEntry(rec.id)
  if (!spread) goPage(PAGE.journal) // on a phone, turn to the day's page to give it a title
}

// the title is written as large as fits: its longest word across the page, three lines at most
function titleSize(title) {
  const t = title.trim() || 'A title for today'
  const longest = Math.max(4, ...t.split(/\s+/).map((w) => w.length))
  return `${Math.min(13, 92 / (longest * 0.56), 560 / Math.max(t.length, 10)).toFixed(2)}cqi`
}

// the date stamp opens the browser's date picker
function pickDate(input) {
  try {
    input.showPicker()
  } catch {
    input.focus()
  }
}

/* ---------- page 14: the day's page ---------- */

export function JournalA() {
  const { spread } = usePageInfo()
  const e = useShownEntry()
  const numbers = useNumbers()
  const [error, setError] = useState('')
  const dateRef = useRef(null)

  if (!e)
    return (
      <Page className="jr jr-day" kicker="Journal" title="The first page">
        <div className="jr-stage">
          <div className="jr-slot kt-corners" style={{ '--tilt': '-1.5deg' }}>
            <p>a photo, a ticket, a few words about today</p>
          </div>
        </div>
        <button type="button" className="pl-btn pl-btn-primary jr-start" onClick={() => startEntry(null, spread)}>
          Start today’s page
        </button>
      </Page>
    )

  const seed = seedOf(e)
  const r = rng(seed)
  const look = {
    tape: r() < 0.6, // or photo corners
    align: ['start', 'center', 'end'][Math.floor(r() * 3)],
    tilt: ((r() - 0.5) * 5).toFixed(1),
  }
  const ink = inkOf(e)
  const no = numbers.get(e.id) || 1
  const set = (changes) => patch('journal', e.id, changes)
  const onImage = async (file) => {
    if (!file) return
    setError('')
    try {
      set({ image: await downscaleImage(file) })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Page className="jr jr-day">
      <header className="jr-day-head">
        <span className="jr-stamp-wrap">
          <button type="button" className="jr-stamp-btn" onClick={() => pickDate(dateRef.current)} aria-label={`${fmt(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}: change the date`}>
            <Stamp ink={ink} seed={seed} className="jr-datestamp">
              <small>Journal</small>
              <strong>{stampDate(e.date)}</strong>
              <small>{fmt(e.date, { weekday: 'long' })}</small>
            </Stamp>
          </button>
          <input
            ref={dateRef}
            type="date"
            className="jr-date-picker"
            value={e.date}
            onChange={(ev) => ev.target.value && set({ date: ev.target.value })}
            tabIndex={-1}
            aria-hidden
          />
        </span>
        <p className="jr-no" aria-label={`Entry ${no}`}>
          <span>No.</span>
          {no}
        </p>
      </header>

      <div className="jr-title-wrap" style={{ fontSize: titleSize(e.title) }}>
        <span className="jr-title-hl" aria-hidden>
          {e.title.trim() && <mark>{e.title}</mark>}
        </span>
        <textarea
          className="jr-title"
          value={e.title}
          onChange={(ev) => set({ title: ev.target.value.replace(/\n/g, ' ') })}
          onKeyDown={(ev) => ev.key === 'Enter' && (ev.preventDefault(), ev.currentTarget.blur())}
          placeholder="A title for today"
          aria-label="Title"
          maxLength={60}
          rows={1}
        />
      </div>

      <fieldset className="jr-weather">
        <legend className="pl-sr">The weather</legend>
        <span className="jr-label" aria-hidden>
          Weather
        </span>
        {Object.entries(WEATHER).map(([k, label]) => (
          <label key={k} title={label}>
            <input
              type="radio"
              name={`weather-${e.id}`}
              checked={e.weather === k}
              onChange={() => set({ weather: k })}
              onClick={() => e.weather === k && set({ weather: undefined })} // a second click rubs it out
            />
            <WeatherIcon kind={k} />
            {e.weather === k && <Ring seed={seed + k.length} w={40} h={40} />}
            <span className="pl-sr">{label}</span>
          </label>
        ))}
      </fieldset>

      <div className="jr-stage" style={{ '--align': look.align, '--tilt': `${look.tilt}deg` }}>
        {e.image ? (
          <div className={`jr-print ${look.tape ? '' : 'has-corners'}`}>
            <img src={e.image} alt={e.title.trim() ? `Photo: ${e.title}` : 'This day’s photo'} />
            {look.tape ? (
              <>
                <Tape seed={seed} className="jr-tape-a" />
                <Tape seed={seed + 1} ink={ink} className="jr-tape-b" />
              </>
            ) : (
              <span className="kt-corners" aria-hidden />
            )}
          </div>
        ) : (
          <div className="jr-slot kt-corners">
            <p>stick a photo here</p>
          </div>
        )}
      </div>
      <div className="jr-photo-tools">
        {error && (
          <p className="pl-error" role="alert">
            {error}
          </p>
        )}
        <label className="pl-text-link">
          {e.image ? 'Change photo' : '+ Add a photo'}
          <input type="file" accept="image/*" onChange={(ev) => onImage(ev.target.files?.[0])} />
        </label>
        {e.image && (
          <button type="button" className="pl-text-link" onClick={() => set({ image: undefined })}>
            Take it out
          </button>
        )}
      </div>
    </Page>
  )
}

/* ---------- page 15: the writing, and the card of entries ---------- */

export function JournalB() {
  const e = useShownEntry()
  return (
    <Page className="jr jr-write" run={e ? <>Journal · {e.title.trim() || 'Untitled'}</> : undefined}>
      {e ? (
        <Writing key={e.id} entry={e} />
      ) : (
        <div className="jr-entry">
          <p className="jr-body jr-nothing">Nothing written yet. A few lines about today is plenty.</p>
        </div>
      )}
      <Pocket current={e} />
    </Page>
  )
}

function Writing({ entry: e }) {
  const [tagText, setTagText] = useState('')
  const set = (changes) => patch('journal', e.id, changes)
  const addTag = () => {
    const t = tagText.trim().toLowerCase().replace(/\s+/g, '-')
    if (t && !e.tags.includes(t)) set({ tags: [...e.tags, t] })
    setTagText('')
  }

  return (
    <article className="jr-entry">
      <div className="jr-entry-head">
        <span className="jr-entry-date">{fmt(e.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
        <button
          type="button"
          className="pl-icon-btn"
          aria-label="Tear out this page (delete the entry)"
          title="Tear out this page"
          onClick={() => {
            remove('journal', e.id)
            setOpenEntry(null)
          }}
        >
          <Trash size={14} />
        </button>
      </div>

      <textarea
        className="jr-body"
        value={e.body}
        onChange={(ev) => set({ body: ev.target.value })}
        placeholder="How was today? Where did you go, who was there, what will you remember?"
        aria-label="Entry"
      />

      <div className="jr-tags">
        <span className="jr-label">Filed under</span>
        {e.tags.map((t) => (
          <span key={t} className="jr-tag">
            {t}
            <button type="button" aria-label={`Remove tag ${t}`} onClick={() => set({ tags: e.tags.filter((x) => x !== t) })}>
              <X size={10} />
            </button>
          </span>
        ))}
        <input
          value={tagText}
          onChange={(ev) => setTagText(ev.target.value)}
          onKeyDown={(ev) => {
            if (ev.key === 'Enter' || ev.key === ',') {
              ev.preventDefault()
              addTag()
            }
          }}
          onBlur={addTag}
          placeholder="+ tag"
          aria-label="Add a tag"
          maxLength={24}
        />
      </div>
    </article>
  )
}

/* The entries, on a library card that slides out of a pocket: a row each, the date stamped in
 * whichever ink was on the pad that day. */
function Pocket({ current }) {
  const p = usePlanner()
  const { spread } = usePageInfo()
  const numbers = useNumbers()
  const [query, setQuery] = useState('')
  const entries = useMemo(() => byDate(p.journal), [p.journal])
  const q = query.trim().toLowerCase()
  const list = entries.filter((x) => !q || `${x.title} ${x.body} ${x.tags.join(' ')}`.toLowerCase().includes(q))

  return (
    <section className="jr-pocket" aria-label="All entries">
      <div className="jr-card">
        <div className="jr-card-row jr-card-head" aria-hidden>
          <span>No.</span>
          <span>Date</span>
          <span>Title</span>
        </div>
        {list.length ? (
          <ol className="jr-card-rows">
            {list.map((x) => {
              const r = rng(seedOf(x) + 3)
              const pad = ['federal', 'purple', 'red', 'federal'][Math.floor(r() * 4)]
              return (
                <li key={x.id}>
                  <button type="button" className="jr-card-row" onClick={() => select(x.id, current)} aria-current={current && x.id === current.id ? 'true' : undefined}>
                    <span className="jr-card-no">{numbers.get(x.id)}</span>
                    <span className="jr-card-date" style={{ '--stamp': INKS[pad], '--tilt': `${((r() - 0.5) * 5).toFixed(1)}deg`, '--mx': `${Math.floor(r() * 140)}px` }}>
                      {stampDate(x.date, '2-digit')}
                    </span>
                    <span className="jr-card-title">{x.title.trim() || 'Untitled'}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="jr-card-empty">{entries.length ? 'No entries match.' : 'Your entries will gather here.'}</p>
        )}
      </div>
      <div className="jr-pocket-front">
        <span className="jr-pocket-label">Journal entries</span>
        <label className="jr-find">
          Find
          <input type="search" value={query} onChange={(ev) => setQuery(ev.target.value)} aria-label="Search your journal" />
        </label>
        <button type="button" className="pl-btn pl-btn-primary pl-btn-sm" onClick={() => startEntry(current, spread)}>
          + New page
        </button>
      </div>
    </section>
  )
}
