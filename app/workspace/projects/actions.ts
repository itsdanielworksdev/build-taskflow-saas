'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

export type ProjectActionState = { error?: string }

const projectSchema = z.object({
  name: z.string().trim().min(1, 'Enter a project name.').max(120, 'Project names must be 120 characters or fewer.'),
  description: z.string().trim().max(3000, 'Descriptions must be 3,000 characters or fewer.'),
  status: z.enum(['planned', 'active', 'on_hold', 'completed']),
  startDate: z.union([z.literal(''), z.iso.date()]),
  dueDate: z.union([z.literal(''), z.iso.date()]),
}).refine((values) => !values.startDate || !values.dueDate || values.startDate <= values.dueDate, {
  message: 'The due date must be on or after the start date.',
  path: ['dueDate'],
})

async function getWorkspaceAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: membership, error } = await supabase
    .from('workspace_members')
    .select('workspace_id, role')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()

  if (error || !membership || !['owner', 'admin'].includes(membership.role)) return null
  return { supabase, user, workspaceId: membership.workspace_id }
}

function readProject(formData: FormData) {
  return projectSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description') ?? '',
    status: formData.get('status'),
    startDate: formData.get('start_date') ?? '',
    dueDate: formData.get('due_date') ?? '',
  })
}

export async function createProjectAction(_state: ProjectActionState, formData: FormData): Promise<ProjectActionState> {
  const access = await getWorkspaceAdmin()
  if (!access) return { error: 'Only workspace owners and admins can create projects.' }

  const parsed = readProject(formData)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Check the project details and try again.' }

  const { data, error } = await access.supabase.from('projects').insert({
    workspace_id: access.workspaceId,
    created_by: access.user.id,
    name: parsed.data.name,
    description: parsed.data.description,
    status: parsed.data.status,
    start_date: parsed.data.startDate || null,
    due_date: parsed.data.dueDate || null,
  }).select('id').single()

  if (error || !data) return { error: 'The project could not be created. Check your workspace access and try again.' }
  revalidatePath('/workspace')
  revalidatePath('/workspace/projects')
  redirect(`/workspace/projects/${data.id}`)
}

export async function updateProjectAction(_state: ProjectActionState, formData: FormData): Promise<ProjectActionState> {
  const access = await getWorkspaceAdmin()
  if (!access) return { error: 'Only workspace owners and admins can edit projects.' }

  const id = z.uuid().safeParse(formData.get('id'))
  if (!id.success) return { error: 'This project link is invalid.' }

  const parsed = readProject(formData)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Check the project details and try again.' }

  const { data, error } = await access.supabase.from('projects').update({
    name: parsed.data.name,
    description: parsed.data.description,
    status: parsed.data.status,
    start_date: parsed.data.startDate || null,
    due_date: parsed.data.dueDate || null,
    updated_at: new Date().toISOString(),
  }).eq('id', id.data).eq('workspace_id', access.workspaceId).select('id').maybeSingle()

  if (error || !data) return { error: 'The project could not be updated. Check your workspace access and try again.' }
  revalidatePath('/workspace')
  revalidatePath('/workspace/projects')
  revalidatePath(`/workspace/projects/${id.data}`)
  redirect(`/workspace/projects/${id.data}`)
}

export async function deleteProjectAction(_state: ProjectActionState, formData: FormData): Promise<ProjectActionState> {
  const access = await getWorkspaceAdmin()
  if (!access) return { error: 'Only workspace owners and admins can delete projects.' }

  const id = z.uuid().safeParse(formData.get('id'))
  if (!id.success) return { error: 'This project link is invalid.' }

  const [{ count: taskCount, error: taskError }, { count: memberCount, error: memberError }] = await Promise.all([
    access.supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('project_id', id.data).eq('workspace_id', access.workspaceId),
    access.supabase.from('project_members').select('id', { count: 'exact', head: true }).eq('project_id', id.data).eq('workspace_id', access.workspaceId),
  ])

  if (taskError || memberError) return { error: 'We could not verify the project’s related work. Try again.' }
  if (taskCount) return { error: 'This project still has tasks. Move or remove its tasks before deleting the project.' }
  if (memberCount) return { error: 'This project still has members. Remove its project members before deleting it.' }

  const { data, error } = await access.supabase.from('projects').delete()
    .eq('id', id.data)
    .eq('workspace_id', access.workspaceId)
    .select('id')
    .maybeSingle()

  if (error || !data) return { error: 'The project could not be deleted. Check your workspace access and try again.' }
  revalidatePath('/workspace')
  revalidatePath('/workspace/projects')
  redirect('/workspace/projects')
}
