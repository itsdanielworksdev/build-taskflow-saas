import Link from 'next/link'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandMark } from '@/components/taskflow/brand-mark'

export default function CheckEmailPage() {
  return (
    <main className="auth-page auth-message-page">
      <section className="auth-message-card" aria-labelledby="confirm-title">
        <BrandMark />
        <span className="auth-message-icon"><MailCheck aria-hidden="true" /></span>
        <span className="auth-eyebrow">ONE QUICK STEP</span>
        <h1 id="confirm-title">Confirm your email.</h1>
        <p>Open the confirmation link we sent to your inbox. Once your email is verified, you can sign in and start setting up your workspace.</p>
        <Button render={<Link href="/" />} variant="outline"><ArrowLeft data-icon="inline-start" />Back to sign in</Button>
      </section>
    </main>
  )
}
