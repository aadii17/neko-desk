import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, List, Settings } from 'lucide-react'
import { LAST_PAGE, PAGE, PAGES, SECTIONS } from './pages'
import { closeBook, goPage, useOpenPage } from './route'
import { useSaveState } from './store'
import { PageInfo } from './Page'
import SettingsDialog from './Settings'
import { Bookplate, Contents, Cover } from './views/Front'
import { YearA, YearB } from './views/Year'
import { MonthA, MonthB } from './views/Month'
import { WeekA, WeekB } from './views/Week'
import { DayA, DayB } from './views/Day'
import { Habits } from './views/Habits'
import { Goals } from './views/Goals'
import { JournalA, JournalB } from './views/Journal'
import { BucketA, BucketB } from './views/Bucket'
import { Vision } from './views/Vision'
import { MonthReview, YearReviewA, YearReviewB } from './views/Review'
import { NotesPage } from './views/Notes'
import './planner.css'

/* CHAPTER, the planner, as a book on the mat.
 *
 * Closed, it's a cover; click it and the cover swings open as the book grows to fill the mat.
 * Open, it shows two pages side by side (one on a phone), with index tabs on the right edge, and
 * turns a page to go anywhere: the arrows under it, the page corners, the arrow keys, the tabs, or
 * any link between pages. The page it's open at is in the address (#/p/4), so Back turns back.
 *
 * A turn is one leaf: its front is the page being turned away, its back the page arriving. The
 * pages under it already show where the turn will land. The leaf's pages are drawings only
 * (inert); the live pages are the ones lying flat. */

const VIEWS = {
  bookplate: Bookplate,
  contents: Contents,
  'year-a': YearA,
  'year-b': YearB,
  'month-a': MonthA,
  'month-b': MonthB,
  'week-a': WeekA,
  'week-b': WeekB,
  'day-a': DayA,
  'day-b': DayB,
  goals: Goals,
  vision: Vision,
  habits: Habits,
  review: MonthReview,
  'journal-a': JournalA,
  'journal-b': JournalB,
  'bucket-a': BucketA,
  'bucket-b': BucketB,
  'notes-a': NotesPage,
  'notes-b': NotesPage,
  'year-review-a': YearReviewA,
  'year-review-b': YearReviewB,
}

const TURN = 760 // ms for a page turn; the cover opens and the book grows in the same time
const EASE = 'cubic-bezier(.4, .1, .25, 1)'

const subscribeSize = (cb) => {
  window.addEventListener('resize', cb)
  return () => window.removeEventListener('resize', cb)
}
// the layout viewport: on phones, innerWidth grows with anything wider than the screen, and the
// book's size depends on it, so that would feed back on itself
const useWindowSize = () => ({
  w: useSyncExternalStore(subscribeSize, () => document.documentElement.clientWidth, () => 1280),
  h: useSyncExternalStore(subscribeSize, () => document.documentElement.clientHeight, () => 800),
})

/* How big a page is, and whether two fit side by side. Room is left for the mat's rulers, the
 * toolbar under the book and, on a phone, the cat's row at the bottom. Pages are about 4:5. */
export function bookLayout(w, h) {
  const phone = w < 810
  const room = h - (phone ? 10 + 70 : 50 + 62) - 54
  if (!phone) {
    const ph = Math.min(900, room)
    const pw = Math.min(ph * 0.8, (w - 120) / 2) // 120: the margins and the index tabs
    if (pw >= 380) return { spread: true, pw: Math.floor(pw), ph: Math.floor(Math.min(ph, pw / 0.6)) }
  }
  const pw = Math.min(w - 20, 560)
  return { spread: false, pw: Math.floor(pw), ph: Math.floor(Math.min(room, pw * 1.85)) }
}

// where the book is: -1 closed, else the spread (two pages) or the page (one at a time)
const posOf = (page, spread) => (page < 0 ? -1 : spread ? page >> 1 : page)
// what lies flat at a position: [left, right], or [page] one at a time
const flat = (pos, spread) => (spread ? (pos < 0 ? [null, 'cover'] : [2 * pos, 2 * pos + 1]) : [pos < 0 ? 'cover' : pos])

export default function PlannerBook() {
  const open = useOpenPage()
  const { w, h } = useWindowSize()
  const { spread, pw, ph } = bookLayout(w, h)
  const target = open == null ? -1 : Math.max(0, Math.min(LAST_PAGE, open))
  const [shown, setShown] = useState(target) // the page lying open (or -1)
  const [turn, setTurn] = useState(null) // { from, to, page }: positions, and the page it lands on
  const [settings, setSettings] = useState(false)
  const tPos = posOf(target, spread)
  const sPos = posOf(shown, spread)

  // when the address moves on, turn to it; one turn at a time, however far
  useEffect(() => {
    if (turn) return
    if (tPos !== sPos) setTurn({ from: sPos, to: tPos, page: target })
    else if (shown !== target) setShown(target)
  }, [turn, tPos, sPos, shown, target])

  const leaf = useRef(null)
  useLayoutEffect(() => {
    if (!turn) return
    const land = () => {
      setShown(turn.page)
      setTurn(null)
    }
    const el = leaf.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return land()
    const fwd = turn.to > turn.from
    const timing = { duration: TURN, easing: EASE, fill: 'forwards' }
    const swing = el.animate([{ transform: `rotateY(${fwd ? 0 : -180}deg)` }, { transform: `rotateY(${fwd ? -180 : 0}deg)` }], timing)
    const shades = [...el.querySelectorAll('.pb-shade')].map((s) => s.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], timing))
    swing.onfinish = land
    return () => {
      swing.onfinish = null
      swing.cancel()
      shades.forEach((s) => s.cancel())
    }
  }, [turn])

  /* ---------- navigation ---------- */
  const atEnd = spread ? 2 * (tPos + 1) > LAST_PAGE : target >= LAST_PAGE
  const next = () => {
    if (atEnd) return
    goPage(spread ? 2 * (tPos + 1) : target + 1)
  }
  // back past the first page closes the book
  const prev = () => {
    if (spread ? tPos <= 0 : target <= 0) closeBook()
    else goPage(spread ? 2 * (tPos - 1) : target - 1)
  }

  useEffect(() => {
    if (target < 0) return
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /* ---------- what's on show ---------- */
  const fwd = turn && turn.to > turn.from
  const from = flat(turn ? turn.from : sPos, spread)
  const to = turn ? flat(turn.to, spread) : from
  let lying // the pages lying flat
  let leafFaces = null // [front, back] of the turning leaf
  if (spread) {
    if (!turn) lying = from
    else if (fwd) {
      lying = [from[0], to[1]]
      leafFaces = [from[1], to[0]]
    } else {
      lying = [to[0], from[1]]
      leafFaces = [to[1], from[0]]
    }
  } else if (!turn) lying = from
  else if (fwd) {
    lying = to
    leafFaces = [from[0], 'paper']
  } else {
    lying = from
    leafFaces = [to[0], 'paper']
  }

  const closedLook = (turn ? turn.to : sPos) === -1
  const k = spread ? Math.min(1, 340 / pw) : Math.min(0.82, 320 / pw) // the closed cover's size
  const section = target >= 0 ? PAGES[target].section : null
  const tabH = Math.min(62, (ph - 32) / SECTIONS.length)

  const sheet = (key, i) => {
    if (key == null) return null
    const side = !spread ? 'single' : i === 0 ? 'left' : 'right'
    return (
      <div key={`s-${key}`} className={`pb-sheet pb-side-${side} ${key === 'cover' ? 'is-cover' : ''}`} style={{ left: spread && i === 1 ? pw : 0 }} data-cat-wall>
        <Sheet k={key} side={side} spread={spread} live />
        {typeof key === 'number' && (
          <>
            {side !== 'right' && <button type="button" className="pb-corner pb-corner-prev" onClick={prev} aria-label={key === 0 ? 'Close the book' : 'Previous page'} tabIndex={-1} />}
            {side !== 'left' && !atEnd && <button type="button" className="pb-corner pb-corner-next" onClick={next} aria-label="Next page" tabIndex={-1} />}
          </>
        )}
      </div>
    )
  }

  const label = target < 0 ? '' : spread ? (tPos === 0 ? 'Contents' : `Pages ${2 * tPos}–${2 * tPos + 1}`) : target === 0 ? 'Inside cover' : `Page ${target}`

  return (
    <div className="pb" data-open={target >= 0}>
      <div className="pb-book" style={{ width: spread ? pw * 2 : pw, height: ph, '--pw': `${pw}px`, '--ph': `${ph}px` }}>
        <div
          className="pb-body"
          data-closed={closedLook}
          style={{
            transform: closedLook ? `${spread ? `translateX(${-pw / 2}px) ` : ''}scale(${k})` : 'none',
            transformOrigin: spread ? '75% 50%' : '50% 50%',
          }}
        >
          <div className="pb-board" aria-hidden />
          {spread && (
            <nav className="pb-tabs" aria-label="Sections" style={{ left: pw * 2 - 12 }}>
              {SECTIONS.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  className={`pb-tab c-${s.color}`}
                  style={{ top: 16 + i * tabH, height: tabH - 4 }}
                  aria-current={section === s.key ? 'true' : undefined}
                  onClick={() => goPage(s.page)}
                  tabIndex={closedLook ? -1 : 0}
                >
                  {s.tab}
                </button>
              ))}
            </nav>
          )}
          {lying.map(sheet)}
          {leafFaces && (
            <div ref={leaf} className="pb-leaf" style={{ left: spread ? pw : 0, transform: `rotateY(${fwd ? 0 : -180}deg)` }} aria-hidden>
              <div className={`pb-face pb-side-${spread ? 'right' : 'single'} ${leafFaces[0] === 'cover' ? 'is-cover' : ''}`} inert>
                <Sheet k={leafFaces[0]} side={spread ? 'right' : 'single'} spread={spread} />
                <div className="pb-shade" />
              </div>
              <div className={`pb-face pb-face-back pb-side-${spread ? 'left' : 'single'}`} inert>
                <Sheet k={leafFaces[1]} side={spread ? 'left' : 'single'} spread={spread} />
                <div className="pb-shade" />
              </div>
            </div>
          )}
        </div>
        {closedLook && !turn && (
          <p className="pb-hint" style={{ top: `calc(50% + ${(ph * k) / 2 + 18}px)` }}>
            Open the book to start planning
          </p>
        )}
      </div>

      <nav className="pb-bar" aria-label="Planner" data-cat-wall hidden={target < 0}>
        <button type="button" className="pb-bar-btn" onClick={closeBook}>
          <ArrowLeft size={15} /> Close
        </button>
        <span className="pb-bar-sep" aria-hidden />
        <button type="button" className="pb-bar-icon" onClick={prev} aria-label={(spread ? tPos <= 0 : target <= 0) ? 'Close the book' : 'Previous page'}>
          <ChevronLeft size={17} />
        </button>
        <button type="button" className="pb-bar-btn pb-bar-pages pl-num" onClick={() => goPage(PAGE.contents)} title="Go to the contents">
          <List size={14} /> {label}
        </button>
        <button type="button" className="pb-bar-icon" onClick={next} disabled={atEnd} aria-label="Next page">
          <ChevronRight size={17} />
        </button>
        <span className="pb-bar-sep" aria-hidden />
        <button type="button" className="pb-bar-icon" onClick={() => setSettings(true)} aria-label="Settings">
          <Settings size={16} />
        </button>
        <SaveDot />
      </nav>

      <SettingsDialog open={settings} onClose={() => setSettings(false)} />
    </div>
  )
}

function Sheet({ k, side, spread, live = false }) {
  if (k === 'cover')
    return live ? (
      <button type="button" className="pb-cover-btn" onClick={() => goPage(PAGE.contents)} aria-label="Open the CHAPTER planner">
        <Cover />
      </button>
    ) : (
      <Cover />
    )
  if (k === 'paper') return <div className="pg pg-blank" />
  const View = VIEWS[PAGES[k].key]
  return (
    <PageInfo.Provider value={{ n: k, side, spread }}>
      <View />
    </PageInfo.Provider>
  )
}

function SaveDot() {
  const s = useSaveState()
  const text = s === 'saving' ? 'Saving…' : s === 'error' ? 'Couldn’t save: this browser’s storage is full' : 'Saved on this device'
  return (
    <span className={`pb-save is-${s}`} role="status" aria-live="polite" title={text}>
      <span aria-hidden />
      <span className="pb-save-text">{text}</span>
    </span>
  )
}
