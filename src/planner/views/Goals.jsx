import { useState } from 'react'
import { ChevronDown, Dumbbell, PiggyBank, Plane, Plus, Target, Trash } from 'lucide-react'
import { add, goalProgress, patch, remove, uid, usePlanner } from '../store'
import { fmt, plannerYear } from '../dates'
import { Bar, Check, Dialog, Empty, Field, QuickAdd, money } from '../ui'
import { Page } from '../Page'

/* Page 4: the year's goals, each tracked by milestones or by an amount saved. */

const ICONS = { fitness: Dumbbell, savings: PiggyBank, travel: Plane, other: Target }

export function Goals() {
  const p = usePlanner()
  const [open, setOpen] = useState(null)
  const [adding, setAdding] = useState(false)

  return (
    <Page
      kicker={`Goals for ${plannerYear()}`}
      title="What I'm working towards"
      actions={
        <button type="button" className="pl-btn pl-btn-primary pl-btn-sm" onClick={() => setAdding(true)}>
          <Plus size={14} /> New goal
        </button>
      }
    >

      {p.goals.length ? (
        <ul className="pl-goals">
          {p.goals.map((g) => {
            const Icon = ICONS[g.icon] || Target
            const pr = goalProgress(g)
            const isOpen = open === g.id
            const doneCount = g.milestones.filter((m) => m.done).length
            return (
              <li key={g.id} className={`pl-goal ${pr >= 1 ? 'is-complete' : ''}`}>
                <button type="button" className="pl-goal-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : g.id)}>
                  <span className="pl-goal-icon">
                    <Icon size={17} strokeWidth={1.7} />
                  </span>
                  <span className="pl-goal-text">
                    <strong>{g.title}</strong>
                    <small>
                      {g.kind === 'amount' ? `${money(g.current)} / ${money(g.target)}` : `${doneCount} of ${g.milestones.length} milestones`}
                      {g.deadline ? ` · by ${fmt(g.deadline, { month: 'short', day: 'numeric', year: 'numeric' })}` : ''}
                    </small>
                  </span>
                  <span className="pl-goal-pct pl-num">{Math.round(pr * 100)}%</span>
                  <ChevronDown size={15} className="pl-chev" />
                </button>
                <Bar value={pr} />
                {isOpen && <GoalDetail goal={g} />}
              </li>
            )
          })}
        </ul>
      ) : (
        <Empty icon={Target} title="No goals yet">
          What do you want this year to be about?
        </Empty>
      )}

      <NewGoal open={adding} onClose={() => setAdding(false)} />
    </Page>
  )
}

function GoalDetail({ goal: g }) {
  const setMilestones = (milestones) => patch('goals', g.id, { milestones })
  return (
    <div className="pl-goal-body">
      {g.kind === 'amount' ? (
        <Field label="Saved so far (₹)">
          {(id) => (
            <input id={id} type="number" min="0" step="1000" inputMode="numeric" value={g.current} onChange={(e) => patch('goals', g.id, { current: Math.max(0, Number(e.target.value) || 0) })} />
          )}
        </Field>
      ) : (
        <>
          <ul className="pl-list">
            {g.milestones.map((m) => (
              <li key={m.id} className="pl-task">
                <Check checked={m.done} onChange={(v) => setMilestones(g.milestones.map((x) => (x.id === m.id ? { ...x, done: v } : x)))} label={m.title} />
                <span className="pl-task-tools">
                  <button type="button" className="pl-icon-btn" aria-label={`Delete milestone “${m.title}”`} onClick={() => setMilestones(g.milestones.filter((x) => x.id !== m.id))}>
                    <Trash size={13} />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <QuickAdd placeholder="Add a milestone" onAdd={(title) => setMilestones([...g.milestones, { id: uid(), title, done: false }])} />
        </>
      )}
      <div className="pl-form-row">
        <Field label="Deadline">{(id) => <input id={id} type="date" value={g.deadline || ''} onChange={(e) => patch('goals', g.id, { deadline: e.target.value })} />}</Field>
      </div>
      <Field label="Notes and reflections">
        {(id) => <textarea id={id} rows={3} value={g.notes || ''} onChange={(e) => patch('goals', g.id, { notes: e.target.value })} placeholder="Why this matters, what's working…" maxLength={2000} />}
      </Field>
      <button type="button" className="pl-btn pl-btn-danger pl-btn-sm" onClick={() => remove('goals', g.id)}>
        <Trash size={13} /> Delete goal
      </button>
    </div>
  )
}

function NewGoal({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} title="New goal">
      {open && <NewGoalForm onClose={onClose} />}
    </Dialog>
  )
}

function NewGoalForm({ onClose }) {
  const [v, setV] = useState({ title: '', kind: 'steps', icon: 'other', target: '', deadline: '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!v.title.trim()) return setError('Give the goal a name.')
    if (v.kind === 'amount' && !(Number(v.target) > 0)) return setError('Add the amount you want to reach.')
    add('goals', {
      title: v.title.trim(),
      kind: v.kind,
      icon: v.kind === 'amount' ? 'savings' : v.icon,
      milestones: [],
      target: v.kind === 'amount' ? Number(v.target) : undefined,
      current: v.kind === 'amount' ? 0 : undefined,
      deadline: v.deadline,
      notes: '',
    })
    onClose()
  }
  return (
    <form className="pl-form" onSubmit={submit} noValidate>
      <Field label="Goal">{(id) => <input id={id} value={v.title} onChange={set('title')} autoFocus maxLength={80} placeholder="Run a half marathon" />}</Field>
      <Field label="Track it by">
        {(id) => (
          <select id={id} value={v.kind} onChange={set('kind')}>
            <option value="steps">Milestones</option>
            <option value="amount">An amount of money</option>
          </select>
        )}
      </Field>
      {v.kind === 'amount' ? (
        <Field label="Target (₹)">{(id) => <input id={id} type="number" min="1" inputMode="numeric" value={v.target} onChange={set('target')} />}</Field>
      ) : (
        <Field label="Kind">
          {(id) => (
            <select id={id} value={v.icon} onChange={set('icon')}>
              <option value="other">General</option>
              <option value="fitness">Health and fitness</option>
              <option value="travel">Travel</option>
            </select>
          )}
        </Field>
      )}
      <Field label="Deadline (optional)">{(id) => <input id={id} type="date" value={v.deadline} onChange={set('deadline')} />}</Field>
      {error && <p className="pl-error" role="alert">{error}</p>}
      <div className="pl-form-actions">
        <button type="button" className="pl-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="pl-btn pl-btn-primary">Add goal</button>
      </div>
    </form>
  )
}
