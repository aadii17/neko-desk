import { useRef, useState } from 'react'
import { Trash } from 'lucide-react'
import { add, patch, remove, setBucketFilter, useBucketFilter, usePlanner } from '../store'
import { fmt, plannerYear, stampDate, today } from '../dates'
import { Page } from '../Page'
import { Check, Dialog, Field, downscaleImage } from '../ui'
import { INKS, Postmark, Ring, Tally, hash, rng } from '../kit'

/* Pages 16 and 17: the bucket list.
 *
 * Page 16 is the list, ticked off in red pen, with a tally of what's done and the category you're
 * looking at circled. Page 17 is a postcard for every wish: printed in one of the inks with the
 * wish on the front (or carrying your photo of it), a stamp in the corner. When the wish comes
 * true, the card is postmarked with the day. A wish keeps its number on both pages. */

const CATS = { travel: 'Travel', adventure: 'Adventure', personal: 'Personal', career: 'Career' }
const CARD_INKS = ['teal', 'red', 'federal', 'orange', 'green', 'purple']

function useShown() {
  const p = usePlanner()
  const filter = useBucketFilter()
  return { all: p.bucket, filter, shown: p.bucket.filter((b) => !filter || b.category === filter) }
}

const numberOf = (all, b) => String(all.indexOf(b) + 1).padStart(2, '0')
const seedOf = (b) => b.scene ?? hash(b.id)

export function BucketA() {
  const { all, filter, shown } = useShown()
  const [adding, setAdding] = useState(false)
  const done = all.filter((b) => b.done).length
  const filters = [['', 'All'], ...Object.entries(CATS)]

  return (
    <Page className="bk bk-list" run={<>Bucket list · {filter ? CATS[filter] : 'every wish'}</>}>
      <header className="bk-head">
        <p className="pg-kicker">Bucket list · {plannerYear()}</p>
        <h2 className="bk-title">
          Before <em>I’m done</em>
        </h2>
        {all.length > 0 && (
          <p className="bk-count">
            <Tally n={done} seed={all.length} />
            <span className="pl-num">
              {done} of {all.length} done
            </span>
          </p>
        )}
      </header>

      <div className="bk-filter" role="group" aria-label="Show">
        {filters.map(([k, label]) => (
          <button key={k || 'all'} type="button" aria-pressed={filter === k} onClick={() => setBucketFilter(k)}>
            {label}
            {filter === k && <Ring seed={label.length * 7} w={80} h={36} />}
          </button>
        ))}
      </div>

      {shown.length ? (
        <ol className="bk-items">
          {shown.map((b) => (
            <li key={b.id} className={b.done ? 'is-done' : ''}>
              <span className="bk-no" aria-hidden>
                {numberOf(all, b)}
              </span>
              <Check checked={b.done} onChange={(v) => patch('bucket', b.id, { done: v, doneOn: v ? today() : undefined })}>
                {b.title}
                <small>
                  {CATS[b.category]}
                  {b.targetDate && ` · by ${fmt(b.targetDate, { month: 'short', year: 'numeric' })}`}
                  {b.done && b.doneOn && ` · done ${fmt(b.doneOn, { day: 'numeric', month: 'short' })}`}
                </small>
              </Check>
              <button type="button" className="pl-icon-btn pl-row-del" aria-label={`Delete “${b.title}”`} onClick={() => remove('bucket', b.id)}>
                <Trash size={13} />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="bk-empty">{all.length ? 'Nothing in this category yet.' : 'Places to see, things to try, skills to learn. Write the first one down.'}</p>
      )}

      <button type="button" className="pl-btn bk-add" onClick={() => setAdding(true)}>
        + Add a wish
      </button>

      <Dialog open={adding} onClose={() => setAdding(false)} title="Add to your bucket list">
        {adding && <BucketForm defaultCat={filter || 'travel'} onClose={() => setAdding(false)} />}
      </Dialog>
    </Page>
  )
}

export function BucketB() {
  const { all, filter, shown } = useShown()
  const [error, setError] = useState('')
  // postmarks already on the cards when the page opened lie still; a new one is pressed on
  const marked = useRef(null)
  if (!marked.current) marked.current = new Set(all.filter((b) => b.done).map((b) => b.id))

  const onImage = async (id, file) => {
    if (!file) return
    setError('')
    try {
      patch('bucket', id, { image: await downscaleImage(file, 720) })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Page className="bk bk-cards" run={<>Bucket list · {filter ? CATS[filter] : 'postcards'}</>}>
      <header className="bk-cards-head">
        <p className="pg-kicker">Postcards · {filter ? CATS[filter] : 'one for every wish'}</p>
        <h2 className="bk-title">
          Wish you <em>were here</em>
        </h2>
      </header>
      {error && (
        <p className="pl-error" role="alert">
          {error}
        </p>
      )}
      {shown.length ? (
        <ul className="bk-grid">
          {shown.map((b, i) => {
            const seed = seedOf(b)
            const r = rng(seed)
            const ink = INKS[CARD_INKS[seed % CARD_INKS.length]]
            return (
              <li
                key={b.id}
                className={`bk-card ${i === 0 ? 'is-big' : ''} ${b.image ? 'has-photo' : ''}`}
                style={{ '--pc': ink, '--tilt': `${((r() - 0.5) * 3.2).toFixed(1)}deg` }}
              >
                <div className="bk-card-front">
                  {b.image && <img src={b.image} alt="" />}
                  <p className="bk-card-words">
                    <span className="bk-card-kicker">
                      No. {numberOf(all, b)} · {CATS[b.category]}
                    </span>
                    <span className="bk-card-wish">{b.title}</span>
                    {b.done && <span className="pl-sr">(done)</span>}
                  </p>
                  <span className="bk-postage" aria-hidden>
                    <span>
                      <b>₹5</b>
                      <i>{CATS[b.category]}</i>
                    </span>
                  </span>
                  {b.done && (
                    <Postmark
                      seed={seed}
                      around={`${CATS[b.category] || 'Bucket'} post`.toUpperCase()}
                      top="DONE"
                      date={b.doneOn ? stampDate(b.doneOn, '2-digit') : String(plannerYear())}
                      className={marked.current.has(b.id) ? '' : 'is-pressed'}
                    />
                  )}
                  <label className="bk-card-photo pl-text-link">
                    {b.image ? 'Change photo' : '+ Photo'}
                    <span className="pl-sr"> for {b.title}</span>
                    <input type="file" accept="image/*" onChange={(ev) => onImage(b.id, ev.target.files?.[0])} />
                  </label>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="bk-empty">Every wish gets a postcard here. Add a photo of the place, or anything that reminds you of it.</p>
      )}
    </Page>
  )
}

function BucketForm({ defaultCat, onClose }) {
  const [v, setV] = useState({ title: '', category: defaultCat, targetDate: '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  return (
    <form
      className="pl-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (!v.title.trim()) return setError('What do you want to do?')
        add('bucket', { ...v, title: v.title.trim(), done: false, scene: Math.floor(Math.random() * 1000) })
        onClose()
      }}
    >
      <Field label="Experience">{(id) => <input id={id} value={v.title} onChange={set('title')} maxLength={80} placeholder="See the Northern Lights" />}</Field>
      <div className="pl-form-row">
        <Field label="Category">
          {(id) => (
            <select id={id} value={v.category} onChange={set('category')}>
              {Object.entries(CATS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="By (optional)">{(id) => <input id={id} type="date" value={v.targetDate} onChange={set('targetDate')} />}</Field>
      </div>
      {error && <p className="pl-error" role="alert">{error}</p>}
      <div className="pl-form-actions">
        <button type="button" className="pl-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="pl-btn pl-btn-primary">Add</button>
      </div>
    </form>
  )
}
