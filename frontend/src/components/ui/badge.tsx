import { FlaskConical } from 'lucide-react'
import type { ReactNode } from 'react'

const tones = {
  neutral: 'bg-slate-100 text-slate-700',
  brand: 'bg-brand-50 text-brand-700',
  success: 'bg-emerald-50 text-emerald-800',
  sample: 'bg-amber-100 text-amber-900',
}

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
  )
}

/** Required next to anything rendered from data/samples.ts. */
export function SampleBadge() {
  return (
    <Badge tone="sample">
      <FlaskConical aria-hidden className="size-3" />
      Sample data
    </Badge>
  )
}
