import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import type { ReactNode } from 'react'

const tones = {
  info: { icon: Info, style: 'border-brand-100 bg-brand-50 text-slate-800' },
  success: { icon: CircleCheck, style: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
  error: { icon: CircleAlert, style: 'border-red-200 bg-red-50 text-red-900' },
}

export function Alert({ tone = 'info', children }: { tone?: keyof typeof tones; children: ReactNode }) {
  const { icon: Icon, style } = tones[tone]
  // Notes that are always on the page are not announced; results of an action are.
  const role = tone === 'error' ? 'alert' : tone === 'success' ? 'status' : undefined
  return (
    <div role={role} className={`flex gap-3 rounded-lg border p-3 text-sm ${style}`}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
