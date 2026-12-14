import { useSyncExternalStore } from 'react'
import DeskmatGrid from './components/DeskmatGrid'
import NekoCat from './components/NekoCat'

/* A blank start: the green drafting mat fills the window and the pixel cat lives in the
 * bottom-left corner beside its "You like cats?" switch. The new design goes in <main>.
 *
 * When something sits on the mat that the cat shouldn't walk over, pass NekoCat an `obstacles`
 * function returning [{ x, y, w, h }] in window coordinates (see the comment in NekoCat.jsx). */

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

export default function App() {
  // phones and tablets: no cursor to chase or run from, so no switch; the cat sits in the corner
  // and goes through its moods by itself (tap it and it reacts)
  const noCursor = useMedia('(hover: none), (pointer: coarse)')

  return (
    <>
      <div className="mat-layer">
        <DeskmatGrid />
      </div>

      <main className="stage">{/* the new design goes here */}</main>

      <NekoCat
        cat="lucky"
        scale={1.5}
        toggleCorner="bottom-left"
        cursorless={noCursor}
        style={{ position: 'fixed', bottom: 11, left: noCursor ? 24 : CAT_HOME_X, zIndex: 30 }}
      />
    </>
  )
}
