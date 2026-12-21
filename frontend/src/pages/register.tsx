import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth-context'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/field'
import { PageHeader } from '@/components/ui/page-header'
import { validateEmail, validatePassword, validateRequired } from '@/lib/validation'

const empty = { name: '', email: '', password: '', confirm: '' }
type Fields = typeof empty

export default function RegisterPage() {
  const { register } = useAuth()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({})

  const bind = (name: keyof Fields) => ({
    value: values[name],
    error: errors[name],
    onChange: (e: { target: { value: string } }) => setValues({ ...values, [name]: e.target.value }),
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    const next = {
      name: validateRequired(values.name, 'Enter your name.'),
      email: validateEmail(values.email),
      password: validatePassword(values.password),
      confirm: values.confirm === values.password ? undefined : "The passwords don't match.",
    }
    setErrors(next)
    if (Object.values(next).every((error) => !error)) void register(values.name, values.email, values.password)
  }

  return (
    <>
      <PageHeader title="Create an account" />
      <form noValidate onSubmit={submit} className="space-y-4">
        <TextField label="Full name" autoComplete="name" {...bind('name')} />
        <TextField label="Email" type="email" autoComplete="email" {...bind('email')} />
        <TextField label="Password" type="password" autoComplete="new-password" hint="At least 12 characters, with upper and lower case letters and a number." {...bind('password')} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" {...bind('confirm')} />
        <Button type="submit" className="w-full">
          Create account
        </Button>
      </form>
      <p className="text-sm text-slate-600">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-brand-700 underline">
          Sign in
        </Link>
      </p>
    </>
  )
}
