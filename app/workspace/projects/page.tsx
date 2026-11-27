import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ProjectFrame } from '@/components/taskflow/projects/project-frame'
import { ProjectList } from '@/components/taskflow/projects/project-list'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Projects — TaskFlow',
  description: 'Create, organize, and track projects across your TaskFlow workspace.',
}

export default async function ProjectsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/?next=%2Fworkspace%2Fprojects')

  const [{ data: profile }, { data: membership }] = await Promise.all([
    supabase.from('profiles').select('display_name').eq('id', user.id).maybeSingle(),
    supabase.from('workspace_members').select('workspace_id, role').eq('user_id', user.id).limit(1).maybeSingle(),
  ])
  if (!membership) redirect('/workspace')

  const [{ data: workspace }, { data: projects }] = await Promise.all([
    supabase.from('workspaces').select('name').eq('id', membership.workspace_id).maybeSingle(),
    supabase.from('projects').select('id, name, description, status, start_date, due_date').eq('workspace_id', membership.workspace_id).order('updated_at', { ascending: false }),
  ])
  const displayName = profile?.display_name || user.user_metadata?.display_name || user.email?.split('@')[0] || 'Teammate'
  const canManage = ['owner', 'admin'].includes(membership.role)

  return <ProjectFrame workspaceName={workspace?.name ?? 'My workspace'} displayName={displayName} email={user.email ?? ''}>
    <ProjectList projects={projects ?? []} canManage={canManage} />
  </ProjectFrame>
}
