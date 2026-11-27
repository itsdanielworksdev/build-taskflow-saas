import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { ProfileWorkspace } from '@/components/taskflow/auth/profile-workspace'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Profile — TaskFlow',
  description: 'Manage your TaskFlow account profile and workspace details.',
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/?next=%2Fprofile')

  const [{ data: profile }, { data: membership, error: membershipError }] = await Promise.all([
    supabase.from('profiles').select('display_name').eq('id', user.id).maybeSingle(),
    supabase.from('workspace_members').select('workspace_id, role').eq('user_id', user.id).limit(1).maybeSingle(),
  ])

  let workspaceName = ''
  let workspaceRole = membership?.role ?? ''
  let workspaceNotice = ''
  let workspaceId = membership?.workspace_id ?? null

  if (!membership && !membershipError) {
    const metadataWorkspace = user.user_metadata?.workspace_name
    const requestedName = typeof metadataWorkspace === 'string' ? metadataWorkspace : 'My workspace'
    const { data: createdId, error } = await supabase.rpc('create_workspace', { workspace_name: requestedName })
    if (error) workspaceNotice = 'Your account is signed in, but we could not create its workspace. Please refresh and try again.'
    else {
      workspaceId = createdId
      workspaceRole = 'owner'
    }
  } else if (membershipError) {
    workspaceNotice = 'We could not load your workspace membership. Please refresh and try again.'
  }

  if (workspaceId) {
    const { data: workspace } = await supabase.from('workspaces').select('name').eq('id', workspaceId).maybeSingle()
    workspaceName = workspace?.name ?? ''
  }

  const metadataName = user.user_metadata?.display_name
  const initialName = profile?.display_name || (typeof metadataName === 'string' ? metadataName : '') || user.email?.split('@')[0] || 'Teammate'

  return <ProfileWorkspace userId={user.id} email={user.email ?? ''} initialName={initialName} workspaceName={workspaceName} workspaceRole={workspaceRole} workspaceNotice={workspaceNotice} />
}
