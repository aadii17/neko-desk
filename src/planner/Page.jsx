import { createContext, useContext, useId } from 'react'
import { setNote, usePlanner } from './store'
import { PAGES, SECTIONS } from './pages'

/* One printed page of the planner: a running head (a typed kicker and a printed title, with any
 * controls on the right), the content, and a running foot: the section's name and the page number
 * at the outer corner. The book says which page this is and where it sits (left, right, or alone
 * on a phone). */

export const PageInfo = createContext({ n: 0, side: 'right', spread: true })
export const usePageInfo = () => useContext(PageInfo)

export function Page({ kicker, title, actions, children, fill = false, className = '', run }) {
  const { n } = usePageInfo()
  const section = SECTIONS.find((s) => s.key === PAGES[n]?.section)
  return (
    <article className={`pg ${className}`}>
      {(kicker || title || actions) && (
        <header className="pg-head">
          <div className="pg-heading">
            {kicker && <p className="pg-kicker">{kicker}</p>}
            {title && <h2 className="pg-title">{title}</h2>}
          </div>
          {actions && <div className="pg-actions">{actions}</div>}
        </header>
      )}
      <div className={`pg-body ${fill ? 'is-fill' : ''}`}>{children}</div>
      {n > 0 && (
        <footer className="pg-num" aria-label={`Page ${n}`}>
          <span className="pg-run" aria-hidden>
            {run ?? `Chapter · ${section ? section.tab : 'Contents'}`}
          </span>
          <span className="pl-num">{n}</span>
        </footer>
      )}
    </article>
  )
}

// a small labelled block within a page
export const Block = ({ title, action, children, className = '' }) => (
  <section className={`pg-block ${className}`}>
    {(title || action) && (
      <header className="pg-block-head">
        {title && <h3>{title}</h3>}
        {action}
      </header>
    )}
    {children}
  </section>
)

// a question to answer in your own hand, on ruled lines (kept in notes[k])
export function Prompt({ label, k, rows = 2, placeholder }) {
  const p = usePlanner()
  const id = useId()
  return (
    <div className="pl-prompt">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} className="pl-lined" rows={rows} value={p.notes[k] || ''} onChange={(e) => setNote(k, e.target.value)} placeholder={placeholder} maxLength={1500} />
    </div>
  )
}