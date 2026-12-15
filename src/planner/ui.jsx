import { useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Tick } from './kit'

/* The planner's small shared pieces. Styles are in planner.css. */

export const COLORS = ['green', 'lavender', 'peach', 'blue', 'rose', 'yellow']

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
export const money = (n) => inr.format(Math.round(n || 0))

export function Check({ checked, onChange, label, children, className = '' }) {
  return (
    <label className={`pl-check ${checked ? 'is-done' : ''} ${className}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="pl-check-box" aria-hidden>
        {checked && <Tick />}
      </span>
      <span className="pl-check-label">{children ?? label}</span>
    </label>
  )
}

export const Bar = ({ value, tone = 'green' }) => (
  <div className={`pl-bar pl-bar-${tone}`} role="presentation">
    <span style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }} />
  </div>
)

/* A modal form. Native <dialog>: focus is trapped and Escape closes it. */
export function Dialog({ open, onClose, title, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      // showModal focuses the first button (Close); start in the form's first field instead
      d.querySelector('form input:not([type=hidden]), form select, form textarea')?.focus()
    }
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className="pl-dialog"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()} // a click on the backdrop
    >
      {open && (
        <div className="pl-dialog-inner">
          <header>
            <h2>{title}</h2>
            <button type="button" className="pl-icon-btn" onClick={onClose} aria-label="Close">
              <X size={16} />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function Field({ label, children, hint }) {
  const id = useId()
  const child = typeof children === 'function' ? children(id) : children
  return (
    <div className="pl-field">
      <label htmlFor={id}>{label}</label>
      {typeof children === 'function' ? child : <div id={id}>{child}</div>}
      {hint && <p className="pl-hint">{hint}</p>}
    </div>
  )
}

export const Empty = ({ icon: Icon, title, children }) => (
  <div className="pl-empty">
    {Icon && <Icon size={20} strokeWidth={1.6} />}
    <p className="pl-empty-title">{title}</p>
    {children && <p className="pl-empty-text">{children}</p>}
  </div>
)

/* One-line add: type and press Enter. */
export function QuickAdd({ placeholder, onAdd, label }) {
  const [text, setText] = useState('')
  return (
    <form
      className="pl-quick"
      onSubmit={(e) => {
        e.preventDefault()
        const t = text.trim()
        if (!t) return
        onAdd(t)
        setText('')
      }}
    >
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={label || placeholder} maxLength={140} />
    </form>
  )
}

/* Photos are shrunk before they're kept, so the browser's storage lasts (about 40 KB each). */
export function downscaleImage(file, max = 720) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('That file isn’t an image.'))
    const url = URL.createObjectURL(file)
    const img = new window.Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.78))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('That image couldn’t be opened.'))
    }
    img.src = url
  })
}
