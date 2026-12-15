import { useSyncExternalStore } from 'react'
import { addDays, startOfWeek, today } from './dates'

/* The planner's data, in one place.
 *
 * For now it is kept in this browser (localStorage), saved a moment after each change. The
 * screens only use usePlanner() and the actions below, so moving to Supabase later means changing
 * this file, not the screens.
 *
 * Collections (arrays of records with an `id`):
 *   tasks         { id, date, title, done, priority }
 *   events        { id, date, endDate?, start?, end?, title, color }   timed ones show in the day view
 *   habits        { id, name, log: { [date]: true } }
 *   goals         { id, title, icon, kind: 'steps' | 'amount', milestones: [{ id, title, done }],
 *                   target?, current?, deadline?, notes? }
 *   journal       { id, date, title, body, tags: [], image? }
 *   bucket        { id, title, category, done, targetDate?, image?, scene }
 *   specials      { id, md: 'MM-DD', title, kind: 'birthday' | 'anniversary' | 'other' }   every year
 * Plus: profile { name }, and notes { [key]: text } for everything written freely. The keys:
 *   'YYYY-MM-DD' a day · 'YYYY-MM' a month · 'year-YYYY' the year · 'word-YYYY' its word ·
 *   'review:YYYY-MM:prompt' a monthly review · 'review:YYYY:prompt' the year in review · 'page:N' a notes page */

const KEY = 'chapter-planner-v1'
const SAVE_DELAY = 400

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()))

function seed() {
  const t = today()
  const d = (n) => addDays(t, n)
  const week = startOfWeek(t)
  const w = (n) => addDays(week, n)
  const habitLog = (pattern) => {
    const log = {}
    for (let i = 0; i < 14; i++) if (pattern[i % pattern.length] === '1') log[d(-i)] = true
    return log
  }
  return {
    version: 1,
    profile: { name: '' },
    notes: {
      [t]: 'Focus on getting the design ready for review tomorrow.',
      [t.slice(0, 7)]: 'Wrap up the year gently. Book the Manali trip.',
      [`review:${t.slice(0, 7)}:wins`]: 'Shipped the new design. Kept up the workouts.',
    },
    tasks: [
      { id: uid(), date: t, title: 'Finish project design', done: false, priority: true },
      { id: uid(), date: t, title: 'Plan weekend trip', done: false, priority: false },
      { id: uid(), date: t, title: '30 min workout', done: false, priority: false },
      { id: uid(), date: t, title: 'Journal for 10 min', done: false, priority: false },
      { id: uid(), date: w(0), title: 'Finalise design', done: true, priority: true },
      { id: uid(), date: w(0), title: 'Client call', done: true, priority: false },
      { id: uid(), date: w(2), title: 'Read 20 pages', done: true, priority: false },
      { id: uid(), date: w(4), title: 'Ship v2 design', done: false, priority: true },
      { id: uid(), date: w(5), title: 'Plan birthday', done: false, priority: true },
      { id: uid(), date: w(6), title: 'Plan the new year', done: false, priority: true },
    ],
    events: [
      { id: uid(), date: t, start: '08:00', end: '09:00', title: 'Workout', color: 'green' },
      { id: uid(), date: t, start: '10:00', end: '12:00', title: 'Project design', color: 'lavender' },
      { id: uid(), date: t, start: '13:00', end: '14:00', title: 'Lunch', color: 'peach' },
      { id: uid(), date: t, start: '14:30', end: '15:30', title: 'Team sync', color: 'blue' },
      { id: uid(), date: d(3), title: 'Project review', color: 'rose' },
      { id: uid(), date: d(8), title: 'Team meeting', color: 'green' },
      { id: uid(), date: d(40), endDate: d(43), title: 'Trip to Manali', color: 'lavender' },
    ],
    habits: [
      { id: uid(), name: 'Workout', log: habitLog('1101111') },
      { id: uid(), name: 'Read', log: habitLog('1110110') },
      { id: uid(), name: 'Drink water', log: habitLog('1111111') },
      { id: uid(), name: 'Meditate', log: habitLog('0110100') },
      { id: uid(), name: 'No sugar', log: habitLog('1011011') },
    ],
    goals: [
      {
        id: uid(), title: 'Improve my fitness', icon: 'fitness', kind: 'steps', deadline: d(120), notes: '',
        milestones: ['Run 5K', 'Work out 3× a week for a month', 'Touch my toes', 'Sleep 7 hours for a month', 'Run 10K'].map((title, i) => ({ id: uid(), title, done: i < 4 })),
      },
      { id: uid(), title: 'Save ₹2,00,000', icon: 'savings', kind: 'amount', target: 200000, current: 140000, deadline: d(200), notes: '', milestones: [] },
      {
        id: uid(), title: 'Travel to 3 new places', icon: 'travel', kind: 'steps', deadline: d(300), notes: '',
        milestones: ['Manali', 'Pondicherry', 'Meghalaya'].map((title, i) => ({ id: uid(), title, done: i < 2 })),
      },
    ],
    journal: [
      { id: uid(), date: t, title: 'A productive day', body: 'Got a lot done today. The design is finally taking shape. Feeling good about the progress.', tags: ['work'], scene: 2 },
      { id: uid(), date: d(-4), title: 'Weekend in the hills', body: 'A short trip, but it was exactly what I needed. Fresh air, good food and great company.', tags: ['travel'], scene: 0 },
      { id: uid(), date: d(-12), title: 'A new beginning', body: 'Here’s to a mindful, healthy and happier year. Excited for what’s in store!', tags: ['reflection'], scene: 4 },
    ],
    specials: [
      { id: uid(), md: d(19).slice(5), title: 'Mom’s birthday', kind: 'birthday' },
      { id: uid(), md: '03-08', title: 'Riya’s birthday', kind: 'birthday' },
      { id: uid(), md: '06-21', title: 'Parents’ anniversary', kind: 'anniversary' },
      { id: uid(), md: '10-02', title: 'Yearly health check-up', kind: 'other' },
    ],
    bucket: [
      { id: uid(), title: 'See the Northern Lights', category: 'travel', done: false, scene: 5 },
      { id: uid(), title: 'Go on a solo trip', category: 'adventure', done: false, scene: 1 },
      { id: uid(), title: 'Learn a new skill', category: 'personal', done: false, scene: 3 },
      { id: uid(), title: 'Run a 10K', category: 'personal', done: false, scene: 0 },
      { id: uid(), title: 'Read 24 books', category: 'personal', done: false, scene: 2 },
      { id: uid(), title: 'Spend a week offline', category: 'adventure', done: true, scene: 4 },
    ],
  }
}

function empty() {
  return { version: 1, profile: { name: '' }, notes: {}, tasks: [], events: [], habits: [], goals: [], journal: [], bucket: [], specials: [] }
}

function load() {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    // planners saved before the finance pages were removed still carry their data: drop it
    const { transactions, budget, ...rest } = JSON.parse(raw) // eslint-disable-line no-unused-vars
    return { specials: [], ...rest } // and from before special days existed
  } catch {
    return null
  }
}

let state = load() || seed()
let saveState = 'saved' // saved | saving | error
let timer = 0
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
    saveState = 'saved'
  } catch {
    saveState = 'error' // usually: the browser's storage is full (photos take room)
  }
  emit()
}

function set(next) {
  state = next
  saveState = 'saving'
  emit()
  window.clearTimeout(timer)
  timer = window.setTimeout(save, SAVE_DELAY)
}

// save right away if the tab is closing mid-delay
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    if (saveState === 'saving') save()
  })
}

export const usePlanner = () => useSyncExternalStore(subscribe, () => state)
export const useSaveState = () => useSyncExternalStore(subscribe, () => saveState)

/* ---------- actions ---------- */
export const add = (col, item) => {
  const rec = { id: uid(), ...item }
  set({ ...state, [col]: [...state[col], rec] })
  return rec
}
export const patch = (col, id, changes) =>
  set({ ...state, [col]: state[col].map((x) => (x.id === id ? { ...x, ...changes } : x)) })
export const remove = (col, id) => set({ ...state, [col]: state[col].filter((x) => x.id !== id) })
export const setField = (key, value) => set({ ...state, [key]: value })
export const setNote = (date, text) => set({ ...state, notes: { ...state.notes, [date]: text } })
export const toggleHabit = (id, date) =>
  set({
    ...state,
    habits: state.habits.map((h) => {
      if (h.id !== id) return h
      const log = { ...h.log }
      if (log[date]) delete log[date]
      else log[date] = true
      return { ...h, log }
    }),
  })
export const startFresh = () => set(empty())
export const restoreSamples = () => set(seed())

/* ---------- the day the planner is looking at (not saved) ---------- */
let cursor = today()
const cursorListeners = new Set()
export const useCursor = () =>
  useSyncExternalStore(
    (l) => {
      cursorListeners.add(l)
      return () => cursorListeners.delete(l)
    },
    () => cursor,
  )
export const setCursor = (d) => {
  cursor = d
  cursorListeners.forEach((l) => l())
}

/* ---------- view state two pages share (not saved) ----------
 * A spread's two pages are separate components, so what they both need, such as the journal entry
 * that's open, lives here. */
function shared(initial) {
  let value = initial
  const ls = new Set()
  const sub = (l) => {
    ls.add(l)
    return () => ls.delete(l)
  }
  return [
    () => useSyncExternalStore(sub, () => value),
    (v) => {
      value = v
      ls.forEach((l) => l())
    },
  ]
}
export const [useOpenEntry, setOpenEntry] = shared(null) // the journal entry on page 13
export const [useBucketFilter, setBucketFilter] = shared('') // the bucket list's category

/* ---------- derived values ---------- */
export const goalProgress = (g) => {
  if (g.kind === 'amount') return g.target ? Math.min(1, (g.current || 0) / g.target) : 0
  return g.milestones.length ? g.milestones.filter((m) => m.done).length / g.milestones.length : 0
}
export const habitStreak = (h, from = today()) => {
  let n = 0
  let d = h.log[from] ? from : addDays(from, -1) // today not ticked yet doesn't break the streak
  while (h.log[d]) {
    n++
    d = addDays(d, -1)
  }
  return n
}
