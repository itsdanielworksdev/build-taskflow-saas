import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { ProjectDetail } from '@/components/taskflow/projects/project-detail'
import { TaskWorkspace } from '@/components/taskflow/projects/task-workspace'
import { ProjectFrame } from '@/components/taskflow/projects/project-frame'
import { createClient } from '@/lib/supabase/server'

type Props = { params: Promise<{ projectId: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectId } = await params
  const supabase = await createClient()
  const { data: project } = await supabase.from('projects').select('name').eq('id', projectId).maybeSingle()
  return { title: project ? `${project.name} — TaskFlow` : 'Project — TaskFlow', description: 'Project details and work tracking in TaskFlow.' }
}

export default async function ProjectPage({ params }: Props) {
  const [{ projectId }, supabase] = await Promise.all([params, createClient()])
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/?next=${encodeURIComponent(`/workspace/projects/${projectId}`)}`)

  const [{ data: profile }, { data: membership }] = await Promise.all([
    supabase.from('profiles').select('display_name').eq('id', user.id).maybeSingle(),
    supabase.from('workspace_members').select('workspace_id, role').eq('user_id', user.id).limit(1).maybeSingle(),
  ])
  if (!membership) redirect('/workspace')

  const [{ data: project }, { data: workspace }] = await Promise.all([
    supabase.from('projects').select('id, name, description, status, start_date, due_date').eq('id', projectId).eq('workspace_id', membership.workspace_id).maybeSingle(),
    supabase.from('workspaces').select('name').eq('id', membership.workspace_id).maybeSingle(),
  ])
  if (!project) notFound()

  const { data: tasks } = await supabase.from('tasks').select('id, title, description, status, priority, due_date').eq('project_id', project.id).eq('workspace_id', membership.workspace_id).order('position', { ascending: true }).limit(100)
  const displayName = profile?.display_name || user.user_metadata?.display_name || user.email?.split('@')[0] || 'Teammate'
  const canManage = ['owner', 'admin'].includes(membership.role)

  return <ProjectFrame workspaceName={workspace?.name ?? 'My workspace'} displayName={displayName} email={user.email ?? ''}>
    <ProjectDetail project={project} tasks={tasks ?? []} canManage={canManage} />
  </ProjectFrame>
}
