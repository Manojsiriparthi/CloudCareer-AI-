import { ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { useUserData } from '@/app/user-data-context'
import { AsyncContent } from '@/components/ui/async-content'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FilterBar } from '@/components/ui/filter-bar'
import { PageHeader } from '@/components/ui/page-header'
import { useAsync } from '@/hooks/use-async'
import { noFilters, passes } from '@/lib/filters'
import { getCourses } from '@/services/catalog'

export default function LearningPage() {
  const { isComplete, setComplete } = useUserData()
  const [filters, setFilters] = useState(noFilters)
  const state = useAsync(getCourses)

  return (
    <>
      <PageHeader
        title="AWS DevOps Learning Hub"
        description="Official guides and training, chosen for cloud, DevOps, platform and SRE roles. Links open the provider's own site."
      />
      <AsyncContent state={state}>
        {(courses) => {
          const shown = courses.filter((c) => passes(filters, { text: `${c.title} ${c.provider} ${c.summary}`, area: c.area, level: c.level }))
          return (
            <>
              <FilterBar filters={filters} areas={courses.map((c) => c.area)} noun="courses" resultCount={shown.length} onChange={setFilters} />
              <ul className="grid gap-4 md:grid-cols-2">
                {shown.map((course) => {
                  const done = isComplete('course', course.id)
                  const action = done ? 'Mark as not finished' : 'Mark as finished'
                  return (
                    <li key={course.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
                      <div className="mb-3 flex flex-wrap gap-2">
                        <Badge tone="brand">{course.area}</Badge>
                        <Badge>{course.level}</Badge>
                        {done && <Badge tone="success">Finished</Badge>}
                      </div>
                      <h2 className="font-semibold">{course.title}</h2>
                      <p className="text-sm text-slate-600">{course.provider}</p>
                      <p className="mt-2 mb-4 text-sm text-slate-700">{course.summary}</p>
                      <div className="mt-auto flex flex-wrap items-center gap-4">
                        <a
                          href={course.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
                        >
                          Open<span className="sr-only"> {course.title} in a new tab</span>
                          <ExternalLink aria-hidden className="size-4" />
                        </a>
                        <Button
                          variant="secondary"
                          aria-label={`${action}: ${course.title}`}
                          onClick={() => setComplete('course', course.id, course.title, !done)}
                        >
                          {action}
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
          )
        }}
      </AsyncContent>
    </>
  )
}
