'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

export type TaskActionState = { error?: string; success?: string }

const taskSchema = z.object({
  projectId: z.uuid(),
  title: z.string().trim().min(1, 'Enter a task name.').max(200, 'Task names must be 200 characters or fewer.'),
  description: z.string().trim().max(5000, 'Descriptions must be 5,000 characters or fewer.').default(''),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  dueDate: z.union([z.literal(''), z.iso.date()]),
})

async function getMember() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: membership, error } = await supabase.from('workspace_members').select('workspace_id').eq('user_id', user.id).limit(1).maybeSingle()
  if (error || !membership) return null
  return { supabase, user, workspaceId: membership.workspace_id }
}

export async function createTaskAction(_state: TaskActionState, formData: FormData): Promise<TaskActionState> {
  const access = await getMember()
  if (!access) return { error: 'Sign in to create a task in this workspace.' }

  const parsed = taskSchema.safeParse({
    projectId: formData.get('project_id'),
    title: formData.get('title'),
    description: formData.get('description') ?? '',
    priority: formData.get('priority') ?? 'medium',
    dueDate: formData.get('due_date') ?? '',
  })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Check the task details and try again.' }

  const { data: project, error: projectError } = await access.supabase.from('projects').select('id').eq('id', parsed.data.projectId).eq('workspace_id', access.workspaceId).maybeSingle()
  if (projectError || !project) return { error: 'This project is not available in your workspace.' }

  const { data: latestTask, error: orderError } = await access.supabase.from('tasks').select('position').eq('project_id', project.id).eq('workspace_id', access.workspaceId).order('position', { ascending: false }).limit(1).maybeSingle()
  if (orderError) return { error: 'We could not prepare the task list. Please try again.' }

  const { error } = await access.supabase.from('tasks').insert({
    workspace_id: access.workspaceId,
    project_id: project.id,
    title: parsed.data.title,
    description: parsed.data.description,
    priority: parsed.data.priority,
    due_date: parsed.data.dueDate || null,
    position: (latestTask?.position ?? -1) + 1,
    created_by: access.user.id,
  })
  if (error) return { error: 'The task could not be created. Check your workspace access and try again.' }

  revalidatePath(`/workspace/projects/${project.id}`)
  revalidatePath('/workspace')
  return { success: 'Task created.' }
}

export async function updateTaskStatusAction(formData: FormData): Promise<void> {
  const access = await getMember()
  if (!access) return
  const parsed = z.object({ id: z.uuid(), projectId: z.uuid(), status: z.enum(['todo', 'in_progress', 'in_review', 'completed']) }).safeParse({
    id: formData.get('id'), projectId: formData.get('project_id'), status: formData.get('status'),
  })
  if (!parsed.success) return

  const { data, error } = await access.supabase.from('tasks').update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq('id', parsed.data.id).eq('project_id', parsed.data.projectId).eq('workspace_id', access.workspaceId).select('id').maybeSingle()
  if (error || !data) return
  revalidatePath(`/workspace/projects/${parsed.data.projectId}`)
  revalidatePath('/workspace')
}
