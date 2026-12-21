import { Check } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/app/auth-context'
import { Alert } from '@/components/ui/alert'
import { Brand } from './brand'

const points = [
  'Practise with labs that use real commands',
  'Compare a job description with your skills',
  'Follow a roadmap that fits your weekly hours',
]

export function AuthLayout() {
  const { user } = useAuth()
  const state = useLocation().state as { from?: string } | null
  if (user) return <Navigate to={state?.from ?? '/dashboard'} replace />

  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <header className="flex flex-col bg-navy-950 p-6 text-white lg:p-12">
        <Brand />
        <div className="my-auto hidden max-w-md lg:block">
          <p className="text-4xl font-semibold tracking-tight text-balance">Get ready for your next AWS, DevOps or SRE role.</p>
          <ul className="mt-8 space-y-3 text-slate-300">
            {points.map((point) => (
              <li key={point} className="flex gap-3">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-blue-400" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </header>
      <main className="flex items-start justify-center bg-white p-6 lg:items-center">
        <div className="w-full max-w-sm space-y-5 py-4">
          <Outlet />
          <Alert>This is a preview. No account is created and nothing you type is sent anywhere. Don't use a real password.</Alert>
        </div>
      </main>
    </div>
  )
}
