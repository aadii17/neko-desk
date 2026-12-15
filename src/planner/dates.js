/* Dates as local 'YYYY-MM-DD' strings: they sort, compare and store simply, with no time-zone drift. */

export const pad = (n) => String(n).padStart(2, '0')
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const today = () => iso(new Date())
export const daysIn = (y, m) => new Date(y, m + 1, 0).getDate()

export const addDays = (s, n) => {
  const d = parse(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
export const addMonths = (s, n) => {
  const d = parse(s)
  const day = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + n)
  d.setDate(Math.min(day, daysIn(d.getFullYear(), d.getMonth())))
  return iso(d)
}

// weeks start on Monday in the week planner and habit tracker
export const startOfWeek = (s) => {
  const d = parse(s)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return iso(d)
}
export const weekDays = (s) => {
  const start = startOfWeek(s)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

// a month as calendar cells, Sunday first, padded with nulls to whole weeks
export const monthGrid = (y, m) => {
  const cells = []
  for (let i = 0; i < new Date(y, m, 1).getDay(); i++) cells.push(null)
  for (let d = 1; d <= daysIn(y, m); d++) cells.push(iso(new Date(y, m, d)))
  while (cells.length % 7) cells.push(null)
  return cells
}

export const fmt = (s, opts) => parse(s).toLocaleDateString('en-US', opts)
// a date as a rubber stamp or a till prints it: 14 DEC 2026 (or 14 DEC 26)
export const stampDate = (s, year = 'numeric') =>
  parse(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year }).replace('Sept', 'Sep').toUpperCase()
export const monthKey = (s) => s.slice(0, 7)
export const inRange = (date, start, end) => date >= start && date <= (end || start)
export const toMinutes = (t) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

// planners are for the coming year: in December, that's next year
export const plannerYear = () => {
  const d = new Date()
  return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear()
}

export const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export const WEEKDAYS_SUN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const WEEKDAYS_MON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
