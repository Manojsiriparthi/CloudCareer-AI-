import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth-context'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/field'
import { PageHeader } from '@/components/ui/page-header'
import { validateEmail, validateRequired } from '@/lib/validation'

export default function LoginPage() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  function submit(event: FormEvent) {
    event.preventDefault()
    const next = { email: validateEmail(email), password: validateRequired(password, 'Enter a password.') }
    setErrors(next)
    if (!next.email && !next.password) void signIn(email, password)
  }

  return (
    <>
      <PageHeader title="Sign in" />
      <form noValidate onSubmit={submit} className="space-y-4">
        <TextField label="Email" type="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="Password" type="password" autoComplete="off" value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" className="w-full">
          Sign in
        </Button>
      </form>
      <Button variant="secondary" className="w-full" onClick={() => void signIn('demo@example.com', '')}>
        Explore without signing in
      </Button>
      <p className="flex flex-wrap justify-between gap-2 text-sm">
        <Link to="/register" className="font-medium text-brand-700 hover:underline">
          Create an account
        </Link>
        <Link to="/forgot-password" className="font-medium text-brand-700 hover:underline">
          Forgot password?
        </Link>
      </p>
    </>
  )
}
