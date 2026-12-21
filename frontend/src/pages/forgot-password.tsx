import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/field'
import { PageHeader } from '@/components/ui/page-header'
import { validateEmail } from '@/lib/validation'
import { authService } from '@/services/auth'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [checked, setChecked] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const next = validateEmail(email)
    setError(next)
    if (next) return
    await authService.requestPasswordReset(email)
    setChecked(true)
  }

  return (
    <>
      <PageHeader title="Reset your password" description="Enter the email address you registered with." />
      <form noValidate onSubmit={(e) => void submit(e)} className="space-y-4">
        <TextField label="Email" type="email" autoComplete="email" value={email} error={error} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" className="w-full">
          Send reset code
        </Button>
      </form>
      {checked && <Alert tone="success">That address is valid. No email was sent, because password reset isn't connected in this preview.</Alert>}
      <Link to="/login" className="inline-block text-sm font-medium text-brand-700 hover:underline">
        Back to sign in
      </Link>
    </>
  )
}
