import { redirect } from 'next/navigation'
import { ProfileWorkspace } from '@/components/taskflow/auth/profile-workspace'
import { createClient } from '@/lib/supabase/server'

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
    if (error) {
      workspaceNotice = 'Your account is signed in, but we could not create its workspace. Please refresh and try again.'
    } else {
      workspaceId = createdId
      workspaceRole = 'owner'
    }
  } else {
    workspaceNotice = 'We could not load your workspace membership. Please refresh and try again.'
  }

  if (workspaceId) {
    const { data: workspace } = await supabase
      .from('workspaces')
      .select('name')
      .eq('id', workspaceId)
      .maybeSingle()
    workspaceName = workspace?.name ?? ''
  }

  const metadataName = user.user_metadata?.display_name
  const initialName = profile?.display_name || (typeof metadataName === 'string' ? metadataName : '') || user.email?.split('@')[0] || 'Teammate'

  return (
    <ProfileWorkspace
      userId={user.id}
      email={user.email ?? ''}
      initialName={initialName}
      workspaceName={workspaceName}
      workspaceRole={workspaceRole}
      workspaceNotice={workspaceNotice}
    />
  )
}
