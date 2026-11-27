import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { TaskflowDashboard } from '@/components/taskflow/dashboard/taskflow-dashboard'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Overview — TaskFlow',
  description: 'Your team’s project and task overview, with live progress and upcoming deadlines.',
}

export default async function WorkspacePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/?next=%2Fworkspace')

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', user.id)
    .maybeSingle()

  let workspaceId: string | null = null
  let workspaceRole = ''
  let workspaceName = ''
  let workspaceNotice = ''

  const { data: membership, error: membershipError } = await supabase
    .from('workspace_members')
    .select('workspace_id, role')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()

  if (membership) {
    workspaceId = membership.workspace_id
    workspaceRole = membership.role
  } else if (!membershipError) {
    const metadataWorkspace = user.user_metadata?.workspace_name
    const requestedName = typeof metadataWorkspace === 'string' ? metadataWorkspace : 'My workspace'
    const { data: createdId, error } = await supabase.rpc('create_workspace', { workspace_name: requestedName })
    if (error) workspaceNotice = 'Your workspace could not be loaded. Please refresh and try again.'
    else {
      workspaceId = createdId
      workspaceRole = 'owner'
    }
  } else {
    workspaceNotice = 'We could not load your workspace membership. Please refresh and try again.'
  }

  if (!workspaceId) {
    return <TaskflowDashboard displayName={profile?.display_name || user.email?.split('@')[0] || 'Teammate'} email={user.email ?? ''} workspaceName="Workspace setup pending" workspaceRole={workspaceRole} projects={[]} tasks={[]} activity={[]} notice={workspaceNotice || 'Your workspace is not available yet.'} />
  }

  const [workspaceResult, projectsResult, tasksResult, activityResult] = await Promise.all([
    supabase.from('workspaces').select('name').eq('id', workspaceId).maybeSingle(),
    supabase.from('projects').select('id, name, status, due_date, updated_at').eq('workspace_id', workspaceId).order('updated_at', { ascending: false }).limit(8),
    supabase.from('tasks').select('id, title, status, priority, due_date, project_id, created_at').eq('workspace_id', workspaceId).order('due_date', { ascending: true, nullsFirst: false }).limit(100),
    supabase.from('activity_logs').select('id, action, entity_type, created_at').eq('workspace_id', workspaceId).order('created_at', { ascending: false }).limit(6),
  ])

  const queryErrors = [workspaceResult.error, projectsResult.error, tasksResult.error, activityResult.error].filter(Boolean)
  if (queryErrors.length) workspaceNotice = 'Some dashboard data could not be refreshed. Check your workspace access and try again.'
  const displayName = profile?.display_name || user.user_metadata?.display_name || user.email?.split('@')[0] || 'Teammate'

  return (
    <TaskflowDashboard
      displayName={displayName}
      email={user.email ?? ''}
      workspaceName={workspaceResult.data?.name ?? 'My workspace'}
      workspaceRole={workspaceRole}
      projects={projectsResult.data ?? []}
      tasks={tasksResult.data ?? []}
      activity={activityResult.data ?? []}
      notice={workspaceNotice}
    />
  )
}
