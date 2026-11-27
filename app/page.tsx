import { AuthForm } from '@/components/taskflow/auth/auth-form'

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const params = await searchParams
  const requestedPath = Array.isArray(params.next) ? params.next[0] : params.next
  const redirectTo = requestedPath?.startsWith('/') && !requestedPath.startsWith('//') && !requestedPath.includes('\\')
    ? requestedPath
    : '/workspace'

  return <AuthForm mode="sign-in" redirectTo={redirectTo} />
}
