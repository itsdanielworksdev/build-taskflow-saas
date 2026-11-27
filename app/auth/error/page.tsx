import Link from 'next/link'
import { ArrowLeft, CircleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandMark } from '@/components/taskflow/brand-mark'

export default function AuthErrorPage() {
  return (
    <main className="auth-page auth-message-page">
      <section className="auth-message-card" aria-labelledby="auth-error-title">
        <BrandMark />
        <span className="auth-message-icon auth-message-icon-error"><CircleAlert aria-hidden="true" /></span>
        <span className="auth-eyebrow">LINK EXPIRED OR INVALID</span>
        <h1 id="auth-error-title">Let’s try that again.</h1>
        <p>This sign-in link may have expired or already been used. Return to TaskFlow and request a fresh link.</p>
        <Button render={<Link href="/" />} variant="outline"><ArrowLeft data-icon="inline-start" />Back to sign in</Button>
      </section>
    </main>
  )
}
