import { Flag, Trash } from 'lucide-react'
import { patch, remove } from '../store'
import { Check } from '../ui'

/* A task: tick it, flag it as a priority, or delete it. */
export default function TaskRow({ task }) {
  return (
    <li className="pl-task">
      <Check checked={task.done} onChange={(v) => patch('tasks', task.id, { done: v })} label={task.title} />
      <span className="pl-task-tools">
        <button
          type="button"
          className={`pl-icon-btn pl-flag ${task.priority ? 'is-on' : ''}`}
          aria-pressed={task.priority}
          aria-label={task.priority ? `Unmark “${task.title}” as a priority` : `Mark “${task.title}” as a priority`}
          onClick={() => patch('tasks', task.id, { priority: !task.priority })}
        >
          <Flag size={13} />
        </button>
        <button type="button" className="pl-icon-btn" aria-label={`Delete “${task.title}”`} onClick={() => remove('tasks', task.id)}>
          <Trash size={13} />
        </button>
      </span>
    </li>
  )
}
