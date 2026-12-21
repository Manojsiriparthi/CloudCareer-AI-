import { Clock, IndianRupee } from 'lucide-react'
import { useState } from 'react'
import { useUserData } from '@/app/user-data-context'
import { AsyncContent } from '@/components/ui/async-content'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { FilterBar } from '@/components/ui/filter-bar'
import { PageHeader } from '@/components/ui/page-header'
import { ProgressBar } from '@/components/ui/progress-bar'
import { useAsync } from '@/hooks/use-async'
import { noFilters, passes } from '@/lib/filters'
import { percent } from '@/lib/format'
import { getLabs } from '@/services/catalog'

export default function LabsPage() {
  const { progress } = useUserData()
  const [filters, setFilters] = useState(noFilters)
  const state = useAsync(getLabs)

  return (
    <>
      <PageHeader title="Hands-on Labs" description="Guided exercises you run on your own machine or sandbox AWS account. Tick off steps as you go." />
      <AsyncContent state={state}>
        {(labs) => {
          const shown = labs.filter((l) => passes(filters, { text: `${l.title} ${l.summary}`, area: l.area, level: l.level }))
          return (
            <>
              <FilterBar filters={filters} areas={labs.map((l) => l.area)} noun="labs" resultCount={shown.length} onChange={setFilters} />
              <ul className="grid gap-4 md:grid-cols-2">
                {shown.map((lab) => {
                  const done = progress.labSteps[lab.id]?.length ?? 0
                  const action = done === lab.steps.length ? 'Review lab' : done > 0 ? 'Continue lab' : 'Start lab'
                  return (
                    <li key={lab.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
                      <div className="mb-3 flex flex-wrap gap-2">
                        <Badge tone="brand">{lab.area}</Badge>
                        <Badge>{lab.level}</Badge>
                      </div>
                      <h2 className="font-semibold">{lab.title}</h2>
                      <p className="mt-1 text-sm text-slate-700">{lab.summary}</p>
                      <ul className="my-4 space-y-1.5 text-sm text-slate-600">
                        <li className="flex items-center gap-2">
                          <Clock aria-hidden className="size-4 shrink-0" /> About {lab.minutes} minutes
                        </li>
                        <li className="flex items-center gap-2">
                          <IndianRupee aria-hidden className="size-4 shrink-0" /> {lab.cost}
                        </li>
                      </ul>
                      <div className="mt-auto space-y-4">
                        <ProgressBar label="Steps done" value={percent(done, lab.steps.length)} detail={`${done} of ${lab.steps.length}`} />
                        <ButtonLink to={`/labs/${lab.id}`} variant="secondary" aria-label={`${action}: ${lab.title}`}>
                          {action}
                        </ButtonLink>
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
