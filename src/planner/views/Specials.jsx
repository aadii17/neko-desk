import { useState } from 'react'
import { Cake, Heart, Plus, Star, Trash } from 'lucide-react'
import { add, remove, usePlanner } from '../store'
import { fmt } from '../dates'
import { Block } from '../Page'
import { Dialog, Field } from '../ui'

/* Birthdays, anniversaries and other days that come back every year. They're kept by month and
 * day only, and show up on the year, month and day pages of any year. */

export const KINDS = {
  birthday: { label: 'Birthday', icon: Cake },
  anniversary: { label: 'Anniversary', icon: Heart },
  other: { label: 'Something yearly', icon: Star },
}

export const specialsOn = (specials, date) => specials.filter((s) => s.md === date.slice(5))

export function SpecialIcon({ kind, size = 12 }) {
  const Icon = (KINDS[kind] || KINDS.other).icon
  return <Icon size={size} strokeWidth={2} aria-hidden className="pl-special-icon" />
}

export function SpecialDays({ year }) {
  const p = usePlanner()
  const [adding, setAdding] = useState(false)
  const list = [...p.specials].sort((a, b) => a.md.localeCompare(b.md))
  return (
    <Block
      title="Birthdays and special days"
      action={
        <button type="button" className="pl-icon-btn" onClick={() => setAdding(true)} aria-label="Add a birthday or special day">
          <Plus size={15} />
        </button>
      }
    >
      {list.length ? (
        <ul className="pl-specials">
          {list.map((s) => (
            <li key={s.id}>
              <span className="pl-num pl-specials-date">{fmt(`${year}-${s.md}`, { month: 'short', day: 'numeric' })}</span>
              <SpecialIcon kind={s.kind} />
              <span className="pl-specials-title">{s.title}</span>
              <button type="button" className="pl-icon-btn pl-row-del" aria-label={`Remove “${s.title}”`} onClick={() => remove('specials', s.id)}>
                <Trash size={12} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pl-muted">Birthdays and anniversaries added here come back every year.</p>
      )}
      <Dialog open={adding} onClose={() => setAdding(false)} title="Add a special day">
        {adding && <SpecialForm year={year} onClose={() => setAdding(false)} />}
      </Dialog>
    </Block>
  )
}

function SpecialForm({ year, onClose }) {
  const [v, setV] = useState({ date: '', title: '', kind: 'birthday' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  return (
    <form
      className="pl-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (!v.title.trim()) return setError('Whose day is it, or what is it?')
        if (!v.date) return setError('Pick the date.')
        add('specials', { md: v.date.slice(5), title: v.title.trim(), kind: v.kind })
        onClose()
      }}
    >
      <Field label="What">{(id) => <input id={id} value={v.title} onChange={set('title')} maxLength={60} placeholder="Riya’s birthday" />}</Field>
      <div className="pl-form-row">
        <Field label="Date" hint="Only the day and month are kept.">
          {(id) => <input id={id} type="date" value={v.date} min={`${year}-01-01`} max={`${year}-12-31`} onChange={set('date')} />}
        </Field>
        <Field label="Kind">
          {(id) => (
            <select id={id} value={v.kind} onChange={set('kind')}>
              {Object.entries(KINDS).map(([k, { label }]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          )}
        </Field>
      </div>
      {error && <p className="pl-error" role="alert">{error}</p>}
      <div className="pl-form-actions">
        <button type="button" className="pl-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="pl-btn pl-btn-primary">Add</button>
      </div>
    </form>
  )
}
