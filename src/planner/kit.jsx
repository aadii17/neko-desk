import { useId } from 'react'

/* The book's paper kit: the marks a hand and a desk leave on paper. A rubber stamp, tape, a pen
 * circling something, tally marks, a postmark, a barcode. Each is drawn from a seed, so a mark looks
 * the same every time you come back to it, but no two marks are alike. Styles: planner.css, "kit". */

export function rng(seed) {
  let a = ((seed | 0) + 1) * 9973
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// a seed from anything: an id, a date, a title
export function hash(s = '') {
  let h = 2166136261
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}
const f = (n) => n.toFixed(1)

/* The inks the book is printed in: risograph colours (approximations of the drum inks). */
export const INKS = {
  blue: '#0078bf',
  federal: '#3d5588',
  red: '#f15060',
  teal: '#00838a',
  green: '#00a95c',
  orange: '#ff6c2f',
  purple: '#765ba7',
  yellow: '#ffb511',
}
export const INK_NAMES = { blue: 'Blue', federal: 'Federal blue', red: 'Bright red', teal: 'Teal', green: 'Green', orange: 'Orange', purple: 'Purple', yellow: 'Sunflower' }

/* A rubber stamp, pressed a little crooked, the ink uneven. */
export function Stamp({ ink = 'red', seed = 0, tilt = 7, className = '', children, ...rest }) {
  const r = rng(seed)
  const style = {
    '--stamp': INKS[ink] || ink,
    '--tilt': `${f((r() - 0.5) * tilt)}deg`,
    '--mx': `${Math.floor(r() * 140)}px`,
    '--my': `${Math.floor(r() * 140)}px`,
  }
  return (
    <span className={`kt-stamp ${className}`} style={style} {...rest}>
      {children}
    </span>
  )
}

/* A strip of tape: masking tape, or washi in one of the inks. */
export function Tape({ seed = 0, ink, className = '', style }) {
  const r = rng(seed)
  return (
    <span
      className={`kt-tape ${className}`}
      style={{ '--tilt': `${f((r() - 0.5) * 16)}deg`, ...(ink ? { '--tape': `color-mix(in srgb, ${INKS[ink] || ink} 42%, transparent)` } : null), ...style }}
      aria-hidden
    />
  )
}

/* A loop of pen round something: once round and a little more, never closing neatly. Drawn in a
 * box of w by h, stretched to fit what it circles. */
export function ringPath(seed, w = 100, h = 60) {
  const r = rng(seed)
  const cx = w / 2
  const cy = h / 2
  const rx = w / 2 - 5
  const ry = h / 2 - 5
  const start = -Math.PI * (0.55 + r() * 0.5)
  const sweep = Math.PI * 2 * (1.06 + r() * 0.1)
  const drift = (r() - 0.5) * 0.16
  const n = 12
  const pts = []
  for (let i = 0; i <= n; i++) {
    const t = start + (sweep * i) / n
    const k = 1 + drift * (i / n) + (r() - 0.5) * 0.05
    pts.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k])
  }
  return smooth(pts)
}
// a smooth line through the points (Catmull-Rom, as cubic Béziers)
function smooth(p) {
  let d = `M${f(p[0][0])},${f(p[0][1])}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i]
    const p1 = p[i]
    const p2 = p[i + 1]
    const p3 = p[i + 2] || p2
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`
  }
  return d
}
export function Ring({ seed = 0, w = 100, h = 60, className = '' }) {
  return (
    <svg className={`kt-ring ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden>
      <path d={ringPath(seed, w, h)} pathLength="1" />
    </svg>
  )
}

/* A tick in red pen that runs past its box. */
export const Tick = ({ className = '' }) => (
  <svg className={`kt-tick ${className}`} viewBox="0 0 24 24" aria-hidden>
    <path d="M3.5 12.6c1.6 1.3 3.3 3.2 4.9 5.6C11 11.8 15.3 6.4 21.6 2.4" pathLength="1" />
  </svg>
)

/* Tally marks: four down and one across, in fives. */
export function Tally({ n, seed = 0, className = '' }) {
  if (n < 1) return null
  const r = rng(seed)
  const j = (k) => (r() - 0.5) * k
  const strokes = []
  for (let g = 0; g * 5 < n; g++) {
    const k = Math.min(5, n - g * 5)
    const x0 = g * 31
    for (let i = 0; i < Math.min(4, k); i++) {
      const x = x0 + 4 + i * 5.6 + j(1.4)
      strokes.push(`M${f(x + j(1.6))},${f(3 + r() * 2.5)} L${f(x + j(2.4))},${f(25 - r() * 2.5)}`)
    }
    if (k === 5) strokes.push(`M${f(x0 + j(2))},${f(20 + j(3))} L${f(x0 + 27 + j(2))},${f(8 + j(3))}`)
  }
  const w = Math.ceil(n / 5) * 31
  return (
    <svg className={`kt-tally ${className}`} viewBox={`0 0 ${w} 28`} width={w} height="28" aria-hidden>
      <path d={strokes.join(' ')} />
    </svg>
  )
}

/* The bars under a till receipt (they spell nothing). */
export function Barcode({ value = '', className = '' }) {
  const r = rng(hash(value))
  const bars = []
  let x = 0
  const bar = (w) => {
    bars.push(`M${x + w / 2},0V30`)
    bars.push(w)
  }
  bar(1)
  x += 2
  bar(1)
  x += 2
  for (let i = 0; i < 38; i++) {
    const w = 1 + Math.floor(r() * 3)
    if (i % 2 === 0) bar(w)
    x += w + (i % 2 ? 0 : 1)
  }
  bar(1)
  x += 2
  bar(1)
  x += 1
  const paths = []
  for (let i = 0; i < bars.length; i += 2) paths.push(<path key={i} d={bars[i]} strokeWidth={bars[i + 1]} />)
  return (
    <svg className={`kt-barcode ${className}`} viewBox={`0 0 ${x} 30`} preserveAspectRatio="none" aria-hidden>
      {paths}
    </svg>
  )
}

/* A post office's date stamp: two rings, words round the edge, the date in the middle, and wavy
 * lines to cancel the stamp. */
export function Postmark({ seed = 0, around = 'CHAPTER POST', top = 'DONE', date = '', className = '' }) {
  const id = useId().replace(/:/g, '')
  const r = rng(seed)
  return (
    <svg className={`kt-postmark ${className}`} viewBox="0 0 150 66" style={{ '--tilt': `${f(-14 + r() * 22)}deg` }} aria-hidden>
      <defs>
        <path id={`arc${id}`} d="M9,33 a24,24 0 1,1 48,0" />
      </defs>
      <circle cx="33" cy="33" r="30" />
      <circle cx="33" cy="33" r="20.5" />
      <text className="kt-pm-around">
        <textPath href={`#arc${id}`} startOffset="50%" textAnchor="middle">
          {around}
        </textPath>
      </text>
      <text x="33" y="31.5" textAnchor="middle" className="kt-pm-top">
        {top}
      </text>
      <text x="33" y="41.5" textAnchor="middle" className="kt-pm-date">
        {date}
      </text>
      {[13, 24, 35, 46, 57].map((y, i) => (
        <path key={i} className="kt-pm-wave" d={`M${f(66 + r() * 4)},${f(y + (r() - 0.5) * 2)} q7,-5 14,0 t14,0 t14,0 t14,0 t14,0`} />
      ))}
    </svg>
  )
}

/* The weather, as you'd draw it in the margin. */
export const WEATHER = {
  sun: 'Sunny',
  cloud: 'Cloudy',
  rain: 'Rain',
  wind: 'Windy',
  cold: 'Cold',
}
const WEATHER_PATHS = {
  sun: 'M16 10.6c3.2-.2 5.5 2.4 5.3 5.5-.2 3.1-2.8 5.4-5.8 5.2-3-.2-5.1-2.7-4.9-5.7.2-2.9 2.6-5.1 5.6-5M16.1 3.6l.2 3.5M15.9 25l-.1 3.4M3.6 16.1l3.4-.2M25 16l3.4-.1M7.4 7.3l2.3 2.4M22.4 22.3l2.4 2.4M24.6 7.2l-2.3 2.4M9.6 22.5l-2.4 2.4',
  cloud: 'M9.2 22.6c-3.6.2-4.9-4.1-1.7-5.6-.4-3.7 3.8-5.8 6.3-3.6 1.3-4.3 7.5-4.4 8.6.2 3.9-.6 6.2 3.8 3.4 6.4-.4 1.7-1.6 2.6-3.4 2.6z',
  rain: 'M9.4 18.6c-3.5.1-4.6-3.9-1.5-5.3-.4-3.4 3.6-5.4 5.9-3.3 1.2-4 7-4.1 8.1.2 3.6-.5 5.8 3.5 3.2 6-.4 1.6-1.5 2.4-3.2 2.4zM11 22.4l-1.3 4M16.6 22.2l-1.3 4.1M22.2 22.4l-1.4 4',
  wind: 'M4 12.6c6.2.3 11.8-.3 16.5-.1 4.1.2 4.9-4.9 1.6-5.2-1.8-.1-2.6 1.3-2.3 2.5M4 17.6c8-.2 15 .1 21-.1 3.5-.1 3.7 5 .6 5.2-1.8.1-2.6-1.2-2.4-2.3M6.2 22.4c3-.1 6 .1 9-.1',
  cold: 'M16 5.6l.2 20.6M7.1 10.7l17.8 10.4M24.8 10.6 7.2 21.3M13.6 6.9 16 9.2l2.5-2.3M13.5 25.1l2.6-2.4 2.4 2.4M6 14.2l3.2-1-.8-3.3M26 17.8l-3.2 1 .9 3.3M25.6 14.4l-3.1-1.1.8-3.2M6.4 17.6l3.2 1.1-.9 3.2',
}
export const WeatherIcon = ({ kind }) => (
  <svg className="kt-weather" viewBox="0 0 32 32" aria-hidden>
    <path d={WEATHER_PATHS[kind]} />
  </svg>
)
