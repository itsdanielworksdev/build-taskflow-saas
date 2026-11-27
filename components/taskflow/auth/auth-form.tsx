'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { ArrowRight, Check, Workflow } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { BrandMark } from '@/components/taskflow/brand-mark'
import { createClient } from '@/lib/supabase/client'

type AuthMode = 'sign-in' | 'sign-up' | 'reset' | 'update-password'

const emailSchema = z.string().trim().email('Enter a valid email address.')
const signInSchema = z.object({ email: emailSchema, password: z.string().min(1, 'Enter your password.') })
const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(80, 'Use 80 characters or fewer.'),
  workspace: z.string().trim().min(1, 'Enter a workspace name.').max(80, 'Use 80 characters or fewer.'),
  email: emailSchema,
  password: z.string().min(8, 'Use at least 8 characters for your password.').max(128, 'Use 128 characters or fewer.'),
})
const resetSchema = z.object({ email: emailSchema })
const updateSchema = z.object({
  password: z.string().min(8, 'Use at least 8 characters for your password.').max(128, 'Use 128 characters or fewer.'),
  confirmPassword: z.string().min(1, 'Confirm your new password.'),
}).refine((values) => values.password === values.confirmPassword, {
  message: 'The passwords do not match.',
  path: ['confirmPassword'],
})

const content: Record<AuthMode, { eyebrow: string; title: string; description: string; button: string }> = {
  'sign-in': { eyebrow: 'WELCOME BACK', title: 'Good work starts here.', description: 'Sign in to pick up where your team left off.', button: 'Sign in to TaskFlow' },
  'sign-up': { eyebrow: 'A CLEARER WAY TO WORK', title: 'Make room for meaningful work.', description: 'Create your account and bring your team into focus.', button: 'Create your workspace' },
  reset: { eyebrow: 'ACCOUNT RECOVERY', title: 'A fresh start is close.', description: 'We’ll email you a secure link to choose a new password.', button: 'Send recovery link' },
  'update-password': { eyebrow: 'ACCOUNT RECOVERY', title: 'Choose a new password.', description: 'Use at least 8 characters to keep your account secure.', button: 'Update password' },
}

function callbackUrl(next: string) {
  const redirectUrl = new URL(
    process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
  )
  redirectUrl.searchParams.set('next', next)
  return redirectUrl.toString()
}

export function AuthForm({ mode, redirectTo = '/workspace' }: { mode: AuthMode; redirectTo?: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [fieldError, setFieldError] = useState('')
  const copy = content[mode]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setNotice('')
    setFieldError('')
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    const supabase = createClient()
    setPending(true)

    try {
      if (mode === 'sign-in') {
        const parsed = signInSchema.safeParse(values)
        if (!parsed.success) {
          setFieldError(parsed.error.issues[0]?.message ?? 'Check the information and try again.')
          return
        }
        const { error } = await supabase.auth.signInWithPassword(parsed.data)
        if (error) {
          if (error.code === 'email_not_confirmed' || error.message.toLowerCase().includes('email not confirmed')) {
            setMessage('Confirm your email using the link we sent, then sign in again.')
          } else if (error.status === 429) {
            setMessage('Too many sign-in attempts. Wait a little before trying again.')
          } else if (error.code === 'invalid_credentials') {
            setMessage('The email or password isn’t correct. Try again or reset your password.')
          } else {
            setMessage('We couldn’t sign you in right now. Please try again.')
          }
          return
        }
        router.replace(redirectTo.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : '/workspace')
        router.refresh()
        return
      }

      if (mode === 'sign-up') {
        const parsed = signUpSchema.safeParse(values)
        if (!parsed.success) {
          setFieldError(parsed.error.issues[0]?.message ?? 'Check the information and try again.')
          return
        }
        const { data, error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: callbackUrl('/workspace'),
            data: { display_name: parsed.data.name, workspace_name: parsed.data.workspace },
          },
        })
        if (error) {
          if (error.status === 429) setMessage('Too many requests. Wait a little before trying again.')
          else if (error.code === 'weak_password') setMessage('Choose a stronger password and try again.')
          else setMessage('We couldn’t create your account right now. Check your details and try again.')
          return
        }
        if (data.session) {
          router.replace('/workspace')
          router.refresh()
          return
        }
        setNotice('Check your inbox for a confirmation link. You’ll be able to sign in after confirming your email.')
        return
      }

      if (mode === 'reset') {
        const parsed = resetSchema.safeParse(values)
        if (!parsed.success) {
          setFieldError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.')
          return
        }
        const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
          redirectTo: callbackUrl('/auth/update-password'),
        })
        if (error && error.status === 429) {
          setMessage('Too many requests. Wait a little before trying again.')
          return
        }
        setNotice('If an account exists for that email, a recovery link is on its way.')
        return
      }

      const parsed = updateSchema.safeParse(values)
      if (!parsed.success) {
        setFieldError(parsed.error.issues[0]?.message ?? 'Check the information and try again.')
        return
      }
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
      if (error) {
        setMessage(error.code === 'weak_password' ? 'Choose a stronger password and try again.' : 'We couldn’t update your password. Request a new recovery link and try again.')
        return
      }
      setNotice('Your password has been updated. Sign in with your new password to continue.')
      await supabase.auth.signOut()
      router.refresh()
    } catch {
      setMessage('Something went wrong. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="About TaskFlow">
        <div className="auth-story-top"><BrandMark /><span className="auth-stage">STAGE 02 <i /> AUTHENTICATION</span></div>
        <div className="auth-story-copy">
          <span className="auth-story-kicker"><Workflow aria-hidden="true" /> A CALMER WAY TO MOVE FORWARD</span>
          <h1>Bring your best work<br /><span>into focus.</span></h1>
          <p>One thoughtful workspace for clear priorities, steady progress, and teams doing meaningful work together.</p>
          <div className="auth-story-points">
            <span><Check aria-hidden="true" /> Your work, organized around what matters</span>
            <span><Check aria-hidden="true" /> A shared space built for your team</span>
          </div>
        </div>
        <div className="auth-story-foot"><span>THOUGHTFULLY MADE FOR TEAMS</span><span>01 — 02</span></div>
        <div className="auth-orbit auth-orbit-one" aria-hidden="true" />
        <div className="auth-orbit auth-orbit-two" aria-hidden="true" />
      </section>

      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-panel-mobile-brand"><BrandMark /></div>
        <div className="auth-card">
          <span className="auth-eyebrow">{copy.eyebrow}</span>
          <h2 id="auth-title">{copy.title}</h2>
          <p className="auth-description">{copy.description}</p>

          {message && <Alert className="auth-alert" variant="destructive" role="alert"><AlertTitle>Something needs your attention</AlertTitle><AlertDescription>{message}</AlertDescription></Alert>}
          {notice && <Alert className="auth-alert" role="status"><AlertTitle>You’re all set</AlertTitle><AlertDescription>{notice}</AlertDescription></Alert>}

          {!notice && <form onSubmit={handleSubmit} noValidate>
            <FieldGroup className="auth-fields">
              {mode === 'sign-up' && <>
                <Field data-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('name'))}>
                  <FieldLabel htmlFor="name">Your name</FieldLabel>
                  <Input id="name" name="name" autoComplete="name" placeholder="Alex Morgan" required aria-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('name'))} />
                </Field>
                <Field data-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('workspace'))}>
                  <FieldLabel htmlFor="workspace">Workspace name</FieldLabel>
                  <Input id="workspace" name="workspace" autoComplete="organization" placeholder="Studio North" required aria-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('workspace'))} />
                </Field>
              </>}

              {mode !== 'update-password' && <Field data-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('email'))}>
                <FieldLabel htmlFor="email">Work email</FieldLabel>
                <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" required aria-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('email'))} />
              </Field>}

              {(mode === 'sign-in' || mode === 'sign-up') && <Field data-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('password'))}>
                <div className="auth-label-row"><FieldLabel htmlFor="password">Password</FieldLabel>{mode === 'sign-in' && <Link className="auth-inline-link" href="/forgot-password">Forgot password?</Link>}</div>
                <Input id="password" name="password" type="password" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} placeholder={mode === 'sign-up' ? 'At least 8 characters' : 'Enter your password'} required aria-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('password'))} />
                {mode === 'sign-up' && <span className="auth-hint">Use at least 8 characters.</span>}
              </Field>}

              {mode === 'update-password' && <>
                <Field data-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('password'))}>
                  <FieldLabel htmlFor="password">New password</FieldLabel>
                  <Input id="password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" required aria-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('password'))} />
                </Field>
                <Field data-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('confirm'))}>
                  <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
                  <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Enter your new password again" required aria-invalid={Boolean(fieldError && fieldError.toLowerCase().includes('confirm'))} />
                </Field>
              </>}

              {fieldError && <FieldError className="auth-field-error">{fieldError}</FieldError>}
            </FieldGroup>
            <Button className="auth-submit" type="submit" disabled={pending}>
              {pending ? <Spinner data-icon="inline-start" /> : null}
              {pending ? 'Please wait…' : copy.button}
              {!pending && <ArrowRight data-icon="inline-end" />}
            </Button>
          </form>}

          <div className="auth-switch">
            {mode === 'sign-in' && <>New to TaskFlow? <Link href="/sign-up">Create an account</Link></>}
            {mode === 'sign-up' && <>Already have an account? <Link href="/">Sign in</Link></>}
            {mode === 'reset' && <>Remember your password? <Link href="/">Back to sign in</Link></>}
            {mode === 'update-password' && notice && <Link href="/">Continue to sign in <ArrowRight aria-hidden="true" /></Link>}
            {mode === 'update-password' && !notice && <> <Link href="/forgot-password">Request a new recovery link</Link></>}
          </div>
          <p className="auth-privacy">By continuing, you agree to keep your team’s work private and secure.</p>
        </div>
        <footer className="auth-panel-footer"><span>© 2026 TaskFlow</span><span>Made for meaningful work</span></footer>
      </section>
    </main>
  )
}
