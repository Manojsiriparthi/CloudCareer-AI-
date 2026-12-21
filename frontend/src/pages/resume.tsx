import { FileUp } from 'lucide-react'
import { useId, useState, type ChangeEvent } from 'react'
import { ScoreRing } from '@/components/charts/score-ring'
import { Alert } from '@/components/ui/alert'
import { AsyncContent } from '@/components/ui/async-content'
import { SampleBadge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/ui/page-header'
import { ProgressBar } from '@/components/ui/progress-bar'
import { useAsync } from '@/hooks/use-async'
import { validateResumeFile } from '@/lib/validation'
import { getSampleReport } from '@/services/catalog'

function BulletCard({ title, items }: { title: string; items: string[] }) {
  return (
    <Card title={title} aside={<SampleBadge />}>
      <ul className="list-disc space-y-2 pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Card>
  )
}

export default function ResumePage() {
  const inputId = useId()
  const [check, setCheck] = useState<{ name: string; error?: string }>()
  const report = useAsync(getSampleReport)

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    const error = await validateResumeFile(file).catch(() => "We couldn't read this file. Choose it again.")
    setCheck({ name: file.name, error })
    // Lets the user pick the same file again after fixing it.
    input.value = ''
  }

  return (
    <>
      <PageHeader title="AI Resume Analyzer" description="Check that your resume file is ready, and see what the report will look like." />
      <div className="space-y-5">
        <Card title="Your resume">
          <div className="relative rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-center focus-within:border-brand-600 hover:border-brand-600">
            <FileUp aria-hidden className="mx-auto size-8 text-brand-600" />
            <label htmlFor={inputId} className="mt-3 block text-sm font-semibold">
              Choose or drop a resume
            </label>
            <p id={`${inputId}-hint`} className="mt-1 text-sm text-slate-600">
              PDF or DOCX, up to 5 MB
            </p>
            <input
              id={inputId}
              type="file"
              accept=".pdf,.docx"
              aria-describedby={`${inputId}-hint`}
              onChange={(e) => void onFile(e)}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </div>
          <div className="mt-4">
            {!check && <Alert>Analysis isn't connected yet. Your file is checked in this browser and never uploaded.</Alert>}
            {check?.error && (
              <Alert tone="error">
                <strong className="break-all">{check.name}</strong>: {check.error}
              </Alert>
            )}
            {check && !check.error && (
              <Alert tone="success">
                <strong className="break-all">{check.name}</strong> is a supported file. It was not uploaded or analysed. The report below is an
                example, not your result.
              </Alert>
            )}
          </div>
        </Card>

        <AsyncContent state={report}>
          {(data) => (
            <>
              <Card title="Example report" aside={<SampleBadge />}>
                <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
                  <ScoreRing score={data.score} label="Sample resume score" />
                  <div className="space-y-4">
                    <p className="text-sm text-slate-700">{data.summary}</p>
                    <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                      {data.sections.map((s) => (
                        <ProgressBar key={s.label} label={s.label} value={s.score} />
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
              <div className="grid gap-5 md:grid-cols-2">
                <BulletCard title="Strengths" items={data.strengths} />
                <BulletCard title="Gaps" items={data.gaps} />
              </div>
              <Card title="Suggested rewrites" aside={<SampleBadge />}>
                <p className="mb-4 text-sm text-slate-600">Suggestions need your check. Keep only what is true of your own work.</p>
                <ul className="space-y-4">
                  {data.rewrites.map((r) => (
                    <li key={r.original} className="grid gap-3 border-t border-slate-100 pt-4 text-sm md:grid-cols-2">
                      <div>
                        <p className="mb-1 text-xs font-medium text-slate-600">Original</p>
                        {r.original}
                      </div>
                      <div>
                        <p className="mb-1 text-xs font-medium text-brand-700">Suggested</p>
                        {r.suggested}
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            </>
          )}
        </AsyncContent>
      </div>
    </>
  )
}
