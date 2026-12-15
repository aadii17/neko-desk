import { useId } from 'react'
import { setNote, usePlanner } from '../store'
import { Page, usePageInfo } from '../Page'

/* Pages 18 and 19: blank dotted pages for anything: lists, ideas, sketches of plans. */

export function NotesPage() {
  const p = usePlanner()
  const { n } = usePageInfo()
  const id = useId()
  const key = `page:${n}`
  return (
    <Page kicker="Notes" title={n % 2 ? 'Lists and ideas' : 'Notes'} fill>
      <label htmlFor={id} className="pl-sr">
        Notes on page {n}
      </label>
      <textarea id={id} className="pl-dotted" value={p.notes[key] || ''} onChange={(e) => setNote(key, e.target.value)} placeholder="Anything at all…" maxLength={5000} />
    </Page>
  )
}
