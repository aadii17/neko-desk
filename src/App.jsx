import { useSyncExternalStore } from 'react'
import DeskmatGrid from './components/DeskmatGrid'
import NekoCat from './components/NekoCat'
import PlannerBook from './planner/PlannerBook'

/* The desk: the green drafting mat, the CHAPTER planner lying on it as a book, and the pixel cat
 * in the bottom-left corner. Everything in the planner happens on the book's pages. */

const useMedia = (query) =>
  useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )

// the cat's home sits on the switch's row, just past it (switch: 16px from the corner, ~176 wide)
const CAT_HOME_X = 16 + 176 + 10

// what the cat walks around: the book's pages and the toolbar under it (marked data-cat-wall)
const catObstacles = () => {
  const pad = 6
  return [...document.querySelectorAll('[data-cat-wall]')]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width && r.height)
    .map((r) => ({ x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 }))
}

export default function App() {
  // phones and tablets: no cursor to chase or run from, so no switch; the cat sits in the corner
  const noCursor = useMedia('(hover: none), (pointer: coarse)')

  return (
    <>
      <div className="mat-layer">
        <DeskmatGrid />
      </div>

      <main className="stage">
        <PlannerBook />
      </main>

      <NekoCat
        cat="lucky"
        scale={1.5}
        toggleCorner="bottom-left"
        cursorless={noCursor}
        obstacles={catObstacles}
        style={{ position: 'fixed', bottom: 11, left: noCursor ? 24 : CAT_HOME_X, zIndex: 30 }}
      />
    </>
  )
}
