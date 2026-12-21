import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { useUserData } from '@/app/user-data-context'
import { Alert } from '@/components/ui/alert'
import { AsyncContent } from '@/components/ui/async-content'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/ui/page-header'
import { ProgressBar } from '@/components/ui/progress-bar'
import { useAsync } from '@/hooks/use-async'
import { percent } from '@/lib/format'
import { getLabs } from '@/services/catalog'
import { NotFoundPage } from './not-found'

export default function LabDetailPage() {
  const { labId } = useParams()
  const { progress, toggleLabStep } = useUserData()
  const state = useAsync(getLabs)

  return (
    <AsyncContent state={state}>
      {(labs) => {
        const lab = labs.find((l) => l.id === labId)
        if (!lab) return <NotFoundPage />
        const done = progress.labSteps[lab.id] ?? []
        return (
          <>
            <Link to="/labs" className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">
              <ArrowLeft aria-hidden className="size-4" /> All labs
            </Link>
            <PageHeader
              title={lab.title}
              description={lab.summary}
              aside={
                <div className="flex gap-2">
                  <Badge tone="brand">{lab.area}</Badge>
                  <Badge>{lab.level}</Badge>
                </div>
              }
            />
            <div className="grid items-start gap-5 lg:grid-cols-[1fr_18rem]">
              <Card title="Steps">
                <ol className="space-y-5">
                  {lab.steps.map((step, index) => (
                    <li key={step.title}>
                      <label className="flex gap-3">
                        <input
                          type="checkbox"
                          checked={done.includes(index)}
                          onChange={() => toggleLabStep(lab, index)}
                          className="mt-0.5 size-5 shrink-0 accent-brand-600"
                        />
                        <span className="font-medium">
                          {index + 1}. {step.title}
                        </span>
                      </label>
                      <p className="mt-1 ml-8 text-sm text-slate-700">{step.detail}</p>
                      {step.command && (
                        <pre className="mt-3 ml-8 rounded-lg bg-navy-950 p-3 text-xs break-words whitespace-pre-wrap text-slate-100">
                          <code>{step.command}</code>
                        </pre>
                      )}
                    </li>
                  ))}
                </ol>
                <div className="mt-6 border-t border-slate-100 pt-4 text-sm">
                  <h3 className="font-semibold">Clean up</h3>
                  <p className="mt-1 text-slate-700">{lab.cleanup}</p>
                </div>
              </Card>
              <div className="space-y-5">
                <Card title="Progress">
                  <ProgressBar label="Steps done" value={percent(done.length, lab.steps.length)} detail={`${done.length} of ${lab.steps.length}`} />
                  {done.length === lab.steps.length && (
                    <div className="mt-4">
                      <Alert tone="success">Lab complete. Remember to clean up.</Alert>
                    </div>
                  )}
                </Card>
                <Card title="Before you start">
                  <ul className="list-disc space-y-2 pl-5 text-sm">
                    {lab.prerequisites.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-slate-600">
                    About {lab.minutes} minutes. {lab.cost}.
                  </p>
                </Card>
              </div>
            </div>
          </>
        )
      }}
    </AsyncContent>
  )
}
