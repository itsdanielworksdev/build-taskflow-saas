'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { AlertCircle, CalendarDays, CheckCircle2, Circle, LoaderCircle, Plus } from 'lucide-react'
import { createTaskAction, updateTaskStatusAction, type TaskActionState } from '@/app/workspace/projects/task-actions'

type Task = { id: string; title: string; description: string; status: string; priority: string; due_date: string | null }

const dateFormatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })
const statuses = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'in_review', label: 'In review' },
  { value: 'completed', label: 'Completed' },
]

function SubmitButton() {
  const { pending } = useFormStatus()
  return <button className="tf-project-button tf-project-button-primary" type="submit" disabled={pending}>
    {pending ? <LoaderCircle aria-hidden="true" className="tf-project-spin" /> : <Plus aria-hidden="true" />}{pending ? 'Adding…' : 'Add task'}
  </button>
}

export function TaskWorkspace({ projectId, tasks }: { projectId: string; tasks: Task[] }) {
  const [state, action] = useActionState(createTaskAction, {})
  return <div className="tf-task-workspace">
    <form action={action} className="tf-task-create-form">
      <input type="hidden" name="project_id" value={projectId} />
      <label className="tf-project-field">Task name<input name="title" required maxLength={200} placeholder="What needs to get done?" autoComplete="off" /></label>
      <label className="tf-project-field">Description <span>Optional</span><textarea name="description" maxLength={5000} rows={2} placeholder="Add a little context for your team" /></label>
      <div className="tf-task-create-controls">
        <label className="tf-project-field">Priority<select name="priority" defaultValue="medium"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
        <label className="tf-project-field">Due date<input name="due_date" type="date" /></label>
        <SubmitButton />
      </div>
      {state.error && <p className="tf-project-form-error" role="alert"><AlertCircle aria-hidden="true" />{state.error}</p>}
      {state.success && <p className="tf-task-success" role="status">{state.success}</p>}
    </form>
    {tasks.length ? <ul className="tf-project-task-list">{tasks.map((task) => <li className="tf-project-task" key={task.id}>
      <span className={`tf-task-state task-${task.status}`} aria-hidden="true">{task.status === 'completed' ? <CheckCircle2 /> : <Circle />}</span>
      <span className="tf-task-copy"><strong>{task.title}</strong><small>{task.description || `${task.priority[0]?.toUpperCase()}${task.priority.slice(1)} priority`}</small></span>
      <time>{task.due_date ? dateFormatter.format(new Date(`${task.due_date}T12:00:00`)) : 'No due date'}</time>
      <form action={updateTaskStatusAction} className="tf-task-status-form">
        <input type="hidden" name="id" value={task.id} /><input type="hidden" name="project_id" value={projectId} />
        <label className="sr-only" htmlFor={`status-${task.id}`}>Status for {task.title}</label>
        <select id={`status-${task.id}`} name="status" defaultValue={task.status} onChange={(event) => event.currentTarget.form?.requestSubmit()} aria-label={`Status for ${task.title}`}>
          {statuses.map((status) => <option value={status.value} key={status.value}>{status.label}</option>)}
        </select>
      </form>
    </li>)}</ul> : <div className="tf-project-empty"><span className="tf-empty-icon"><Circle aria-hidden="true" /></span><strong>No tasks in this project yet</strong><p>Add the first task above to get your project moving.</p></div>}
  </div>
}
