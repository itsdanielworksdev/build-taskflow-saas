'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { AlertCircle, LoaderCircle, Trash2 } from 'lucide-react'
import { createProjectAction, deleteProjectAction, updateProjectAction, type ProjectActionState } from '@/app/workspace/projects/actions'

export type ProjectFields = {
  id: string
  name: string
  description: string
  status: string
  start_date: string | null
  due_date: string | null
}

function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus()
  return <button className="tf-project-button tf-project-button-primary" type="submit" disabled={pending}>
    {pending && <LoaderCircle aria-hidden="true" className="tf-project-spin" />}{pending ? pendingLabel : label}
  </button>
}

function ActionError({ error }: ProjectActionState) {
  if (!error) return null
  return <p className="tf-project-form-error" role="alert"><AlertCircle aria-hidden="true" />{error}</p>
}

export function ProjectForm({ project, canManage }: { project?: ProjectFields; canManage: boolean }) {
  const [state, action] = useActionState(project ? updateProjectAction : createProjectAction, {})

  if (!canManage) return <p className="tf-project-permission">Only workspace owners and admins can {project ? 'edit' : 'create'} projects.</p>

  return <form action={action} className="tf-project-form">
    {project && <input type="hidden" name="id" value={project.id} />}
    <label className="tf-project-field">Project name<input name="name" required maxLength={120} defaultValue={project?.name ?? ''} placeholder="e.g. Website refresh" autoComplete="off" /></label>
    <label className="tf-project-field">Description <span>Optional</span><textarea name="description" maxLength={3000} rows={4} defaultValue={project?.description ?? ''} placeholder="What is this project about?" /></label>
    <div className="tf-project-fields-row">
      <label className="tf-project-field">Status<select name="status" defaultValue={project?.status ?? 'active'}><option value="planned">Planned</option><option value="active">Active</option><option value="on_hold">On hold</option><option value="completed">Completed</option></select></label>
      <label className="tf-project-field">Start date<input name="start_date" type="date" defaultValue={project?.start_date ?? ''} /></label>
      <label className="tf-project-field">Due date<input name="due_date" type="date" defaultValue={project?.due_date ?? ''} /></label>
    </div>
    <ActionError error={state.error} />
    <div className="tf-project-form-footer"><span>Dates are optional. You can update these details at any time.</span><SubmitButton label={project ? 'Save changes' : 'Create project'} pendingLabel={project ? 'Saving…' : 'Creating…'} /></div>
  </form>
}

export function DeleteProjectForm({ project }: { project: Pick<ProjectFields, 'id' | 'name'> }) {
  const [state, action] = useActionState(deleteProjectAction, {})
  return <form action={action} className="tf-project-delete-form" onSubmit={(event) => {
    if (!window.confirm(`Delete “${project.name}”? This cannot be undone.`)) event.preventDefault()
  }}>
    <input type="hidden" name="id" value={project.id} />
    <ActionError error={state.error} />
    <button className="tf-project-button tf-project-button-danger" type="submit"><Trash2 aria-hidden="true" />Delete project</button>
  </form>
}
