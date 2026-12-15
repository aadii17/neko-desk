import { useSyncExternalStore } from 'react'

/* Which page the book is open at, in the address: #/p/4 is page 4. No hash: the book is closed on
 * the desk. Each turn is a history step, so the browser's Back button turns back. */

const subscribe = (cb) => {
  window.addEventListener('hashchange', cb)
  window.addEventListener('popstate', cb)
  return () => {
    window.removeEventListener('hashchange', cb)
    window.removeEventListener('popstate', cb)
  }
}
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash, () => '')

// the open page, or null when the book is closed
export const useOpenPage = () => {
  const h = useHash()
  if (!h.startsWith('#/')) return null
  const m = h.match(/^#\/p\/(\d+)/)
  return m ? Number(m[1]) : 1
}

export const goPage = (n) => {
  window.location.hash = `/p/${n}`
}

// close the book: drop the hash (as its own history step, so Back opens it again)
export const closeBook = () => {
  window.history.pushState(null, '', window.location.pathname + window.location.search)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
