'use client'

import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { ArrowRight, LogOut, ShieldCheck, UserRound, Workflow } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { BrandMark } from '@/components/taskflow/brand-mark'
import { createClient } from '@/lib/supabase/client'

const profileSchema = z.object({ displayName: z.string().trim().min(1, 'Enter a name.').max(80, 'Use 80 characters or fewer.') })

export function ProfileWorkspace({
  userId,
  email,
  initialName,
  workspaceName,
  workspaceRole,
  workspaceNotice,
}: {
  userId: string
  email: string
  initialName: string
  workspaceName: string
  workspaceRole: string
  workspaceNotice?: string
}) {
  const [displayName, setDisplayName] = useState(initialName)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [fieldError, setFieldError] = useState('')

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback(null)
    setFieldError('')
    const parsed = profileSchema.safeParse({ displayName })
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Enter a valid name.')
      return
    }

    setPending(true)
    const supabase = createClient()
    const { error } = await supabase.from('profiles').update({ display_name: parsed.data.displayName }).eq('id', userId)
    setPending(false)
    if (error) {
      setFeedback({ kind: 'error', text: 'Your profile could not be saved. Please try again.' })
      return
    }
    setDisplayName(parsed.data.displayName)
    setFeedback({ kind: 'success', text: 'Your profile has been updated.' })
  }

  async function signOut() {
    setPending(true)
    const { error } = await createClient().auth.signOut()
    if (error) {
      setPending(false)
      setFeedback({ kind: 'error', text: 'You could not be signed out. Please try again.' })
      return
    }
    window.location.assign('/')
  }

  const roleLabel = workspaceRole ? workspaceRole.charAt(0).toUpperCase() + workspaceRole.slice(1) : 'Member'

  return (
    <main className="workspace-page">
      <header className="workspace-header">
        <BrandMark />
        <div className="workspace-header-actions"><a href="/workspace" className="workspace-back-link">Back to overview</a><Button variant="outline" onClick={signOut} disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : <LogOut data-icon="inline-start" />}
          Sign out
        </Button></div>
      </header>
      <section className="workspace-content" aria-labelledby="workspace-title">
        <div className="workspace-heading">
          <span className="workspace-kicker"><Workflow aria-hidden="true" /> YOUR TASKFLOW ACCOUNT</span>
          <h1 id="workspace-title">Welcome, {displayName || 'there'}.</h1>
          <p>Your account and workspace are ready. The project dashboard is the next step in TaskFlow.</p>
        </div>

        {workspaceNotice && <Alert className="workspace-alert" variant="destructive"><AlertTitle>Workspace setup needs attention</AlertTitle><AlertDescription>{workspaceNotice}</AlertDescription></Alert>}

        <div className="workspace-cards">
          <Card>
            <CardHeader>
              <div className="workspace-card-icon"><UserRound aria-hidden="true" /></div>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Manage the name shown to your team.</CardDescription>
            </CardHeader>
            <CardContent>
              {feedback && <Alert className="profile-feedback" variant={feedback.kind === 'error' ? 'destructive' : 'default'} role={feedback.kind === 'error' ? 'alert' : 'status'}><AlertDescription>{feedback.text}</AlertDescription></Alert>}
              <form onSubmit={saveProfile}>
                <FieldGroup className="profile-fields">
                  <Field data-invalid={Boolean(fieldError)}>
                    <FieldLabel htmlFor="profile-name">Display name</FieldLabel>
                    <Input id="profile-name" name="displayName" autoComplete="name" maxLength={80} value={displayName} onChange={(event) => setDisplayName(event.target.value)} aria-invalid={Boolean(fieldError)} />
                    {fieldError && <FieldError>{fieldError}</FieldError>}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="profile-email">Email address</FieldLabel>
                    <Input id="profile-email" type="email" value={email} readOnly aria-readonly="true" />
                  </Field>
                </FieldGroup>
                <Button className="profile-save" type="submit" disabled={pending}>
                  {pending ? <Spinner data-icon="inline-start" /> : null}
                  {pending ? 'Saving…' : 'Save profile'}
                  {!pending && <ArrowRight data-icon="inline-end" />}
                </Button>
              </form>
            </CardContent>
            <CardFooter><ShieldCheck aria-hidden="true" /> Your profile is private to your account.</CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <div className="workspace-card-icon"><Workflow aria-hidden="true" /></div>
              <CardTitle>Workspace</CardTitle>
              <CardDescription>Your team’s shared home for projects and tasks.</CardDescription>
            </CardHeader>
            <CardContent className="workspace-summary">
              <span className="workspace-summary-label">CURRENT WORKSPACE</span>
              <strong>{workspaceName || 'Workspace setup pending'}</strong>
              <span className="workspace-role">{roleLabel} <i /> Workspace member</span>
              <Separator />
              <span className="workspace-summary-note">Workspace data is isolated with Supabase row-level security.</span>
            </CardContent>
            <CardFooter><ShieldCheck aria-hidden="true" /> Only members can access this workspace.</CardFooter>
          </Card>
        </div>
        <p className="workspace-stage-note">STAGE 02 <i /> AUTHENTICATION & DATABASE FOUNDATION</p>
      </section>
    </main>
  )
}
