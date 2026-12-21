import { BookOpen, FlaskConical, MessagesSquare, Route } from 'lucide-react'
import { timeAgo } from '@/lib/format'
import type { Activity } from '@/types'
import { EmptyState } from './ui/empty-state'

const kinds = {
  course: { icon: BookOpen, verb: 'Finished course' },
  lab: { icon: FlaskConical, verb: 'Completed lab' },
  question: { icon: MessagesSquare, verb: 'Practised question' },
  roadmap: { icon: Route, verb: 'Finished roadmap task' },
}

export function ActivityList({ activity }: { activity: Activity[] }) {
  if (activity.length === 0) {
    return <EmptyState title="No activity yet">Complete a lab or practise a question and it will show here.</EmptyState>
  }
  return (
    <ul className="space-y-4">
      {activity.map(({ kind, itemId, label, at }) => {
        const { icon: Icon, verb } = kinds[kind]
        return (
          <li key={`${kind}-${itemId}`} className="flex gap-3 text-sm">
            <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
            <div className="min-w-0">
              <p className="text-xs text-slate-600">
                {verb}, <time dateTime={at}>{timeAgo(at)}</time>
              </p>
              <p className="font-medium">{label}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
