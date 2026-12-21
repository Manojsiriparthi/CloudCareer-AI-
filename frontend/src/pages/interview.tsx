import { useState } from 'react'
import { useUserData } from '@/app/user-data-context'
import { AsyncContent } from '@/components/ui/async-content'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FilterBar } from '@/components/ui/filter-bar'
import { PageHeader } from '@/components/ui/page-header'
import { useAsync } from '@/hooks/use-async'
import { noFilters, passes } from '@/lib/filters'
import { getQuestions } from '@/services/catalog'

export default function InterviewPage() {
  const { isComplete, setComplete } = useUserData()
  const [filters, setFilters] = useState(noFilters)
  const state = useAsync(getQuestions)

  return (
    <>
      <PageHeader
        title="Interview Preparation"
        description="Answer out loud first, then open the model answer. These are practice questions, not questions reported from any company."
      />
      <AsyncContent state={state}>
        {(questions) => {
          const shown = questions.filter((q) => passes(filters, { text: `${q.question} ${q.answer}`, area: q.area, level: q.difficulty }))
          return (
            <>
              <FilterBar filters={filters} areas={questions.map((q) => q.area)} noun="questions" resultCount={shown.length} onChange={setFilters} />
              <ul className="space-y-3">
                {shown.map((q) => {
                  const done = isComplete('question', q.id)
                  return (
                    <li key={q.id} className="rounded-xl border border-slate-200 bg-white p-5">
                      <div className="mb-2 flex flex-wrap gap-2">
                        <Badge tone="brand">{q.area}</Badge>
                        <Badge>{q.difficulty}</Badge>
                        {done && <Badge tone="success">Practised</Badge>}
                      </div>
                      <h2 className="font-semibold">{q.question}</h2>
                      <details className="mt-3 text-sm">
                        <summary className="w-fit font-medium text-brand-700">Model answer</summary>
                        <p className="mt-2 max-w-3xl leading-relaxed text-slate-700">{q.answer}</p>
                        <p className="mt-4 font-medium">Follow-up questions</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-700">
                          {q.followUps.map((f) => (
                            <li key={f}>{f}</li>
                          ))}
                        </ul>
                        <Button variant="secondary" className="mt-4" onClick={() => setComplete('question', q.id, q.question, !done)}>
                          {done ? 'Mark as not practised' : 'Mark as practised'}
                        </Button>
                      </details>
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
