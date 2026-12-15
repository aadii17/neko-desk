import { useState } from 'react'
import { add, patch, remove } from '../store'
import { COLORS, Dialog, Field } from '../ui'

/* Add or edit an event. `draft` is a new event's starting values, or an existing event. */
export default function EventDialog({ draft, onClose, timed = false }) {
  return (
    <Dialog open={!!draft} onClose={onClose} title={draft?.id ? 'Edit event' : 'New event'}>
      {draft && <EventForm key={draft.id || draft.date} draft={draft} onClose={onClose} timed={timed || !!draft.start} />}
    </Dialog>
  )
}

function EventForm({ draft, onClose, timed }) {
  const [v, setV] = useState({ title: '', color: 'green', endDate: '', start: '', end: '', ...draft })
  const [error, setError] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const title = v.title.trim()
    if (!title) return setError('Give the event a name.')
    if (v.endDate && v.endDate < v.date) return setError('The end date is before the start date.')
    if (timed && (!v.start || !v.end)) return setError('Add a start and end time, or remove both.')
    if (v.start && v.end && v.end <= v.start) return setError('The end time is before the start time.')
    const rec = { title, date: v.date, color: v.color }
    if (v.endDate && v.endDate !== v.date) rec.endDate = v.endDate
    if (v.start && v.end) Object.assign(rec, { start: v.start, end: v.end })
    if (draft.id) patch('events', draft.id, { endDate: undefined, start: undefined, end: undefined, ...rec })
    else add('events', rec)
    onClose()
  }

  return (
    <form className="pl-form" onSubmit={submit} noValidate>
      <Field label="Name">{(id) => <input id={id} value={v.title} onChange={set('title')} autoFocus maxLength={80} placeholder="Team meeting" />}</Field>
      <div className="pl-form-row">
        <Field label="Date">{(id) => <input id={id} type="date" value={v.date} onChange={set('date')} required />}</Field>
        {!timed && <Field label="Ends (optional)">{(id) => <input id={id} type="date" value={v.endDate || ''} min={v.date} onChange={set('endDate')} />}</Field>}
      </div>
      {timed && (
        <div className="pl-form-row">
          <Field label="From">{(id) => <input id={id} type="time" value={v.start} onChange={set('start')} step="900" />}</Field>
          <Field label="To">{(id) => <input id={id} type="time" value={v.end} onChange={set('end')} step="900" />}</Field>
        </div>
      )}
      <fieldset className="pl-swatches">
        <legend>Colour</legend>
        {COLORS.map((c) => (
          <label key={c} className={`c-${c}`}>
            <input type="radio" name="color" value={c} checked={v.color === c} onChange={set('color')} />
            <span aria-hidden />
            <span className="pl-sr">{c}</span>
          </label>
        ))}
      </fieldset>
      {error && <p className="pl-error" role="alert">{error}</p>}
      <div className="pl-form-actions">
        {draft.id && (
          <button type="button" className="pl-btn pl-btn-danger" onClick={() => { remove('events', draft.id); onClose() }}>
            Delete
          </button>
        )}
        <button type="button" className="pl-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="pl-btn pl-btn-primary">{draft.id ? 'Save' : 'Add event'}</button>
      </div>
    </form>
  )
}
