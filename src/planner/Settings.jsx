import { useState } from 'react'
import { restoreSamples, setField, startFresh, usePlanner } from './store'
import { Dialog, Field } from './ui'

export default function SettingsDialog({ open, onClose }) {
  const p = usePlanner()
  const [confirm, setConfirm] = useState(false)
  const close = () => {
    setConfirm(false)
    onClose()
  }
  return (
    <Dialog open={open} onClose={close} title="Settings">
      <div className="pl-form">
        <Field label="Your name">
          {(id) => (
            <input id={id} value={p.profile.name} maxLength={40} placeholder="What should we call you?" onChange={(e) => setField('profile', { ...p.profile, name: e.target.value })} />
          )}
        </Field>
        <p className="pl-hint">Everything is saved in this browser for now. Accounts and syncing across devices come next.</p>
        <div className="pl-form-row">
          {confirm ? (
            <>
              <span className="pl-hint">{confirm === 'empty' ? 'Remove everything in this planner?' : 'Replace everything in this planner with the examples?'}</span>
              <button
                type="button"
                className="pl-btn pl-btn-danger"
                onClick={() => {
                  if (confirm === 'empty') startFresh()
                  else restoreSamples()
                  close()
                }}
              >
                {confirm === 'empty' ? 'Remove everything' : 'Replace with examples'}
              </button>
              <button type="button" className="pl-btn" onClick={() => setConfirm(false)}>Keep what I have</button>
            </>
          ) : (
            <>
              <button type="button" className="pl-btn" onClick={() => setConfirm('empty')}>Start with an empty planner</button>
              <button type="button" className="pl-btn" onClick={() => setConfirm('samples')}>Show the examples again</button>
            </>
          )}
        </div>
      </div>
    </Dialog>
  )
}
