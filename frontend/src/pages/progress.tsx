import { useUserData } from '@/app/user-data-context'
import { ActivityList } from '@/components/activity-list'
import { ColumnChart } from '@/components/charts/column-chart'
import { AsyncContent } from '@/components/ui/async-content'
import { SampleBadge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/ui/page-header'
import { ProgressBar } from '@/components/ui/progress-bar'
import { useAsync } from '@/hooks/use-async'
import { percent } from '@/lib/format'
import { getCourses, getLabs, getQuestions, getSampleDashboard } from '@/services/catalog'

async function loadCatalog() {
  const [courses, labs, questions, sample] = await Promise.all([getCourses(), getLabs(), getQuestions(), getSampleDashboard()])
  return { courses, labs, questions, sample }
}

export default function ProgressPage() {
  const { progress, isComplete } = useUserData()
  const state = useAsync(loadCatalog)

  return (
    <>
      <PageHeader title="My Learning Progress" description="Counts come from the items you've marked in this browser." />
      <AsyncContent state={state}>
        {({ courses, labs, questions, sample }) => {
          const items = [
            ...courses.map((c) => ({ area: c.area, done: isComplete('course', c.id) })),
            ...labs.map((l) => ({ area: l.area, done: isComplete('lab', l.id) })),
            ...questions.map((q) => ({ area: q.area, done: isComplete('question', q.id) })),
          ]
          const topics = [...new Set(items.map((i) => i.area))].map((area) => {
            const inArea = items.filter((i) => i.area === area)
            return { area, total: inArea.length, done: inArea.filter((i) => i.done).length }
          })
          const totals = [
            { label: 'Courses finished', done: progress.completed.course.length, total: courses.length },
            { label: 'Labs completed', done: progress.completed.lab.length, total: labs.length },
            { label: 'Questions practised', done: progress.completed.question.length, total: questions.length },
          ]

          return (
            <div className="space-y-5">
              <dl className="grid gap-4 sm:grid-cols-3">
                {totals.map((t) => (
                  <div key={t.label} className="rounded-xl border border-slate-200 bg-white p-5">
                    <dt className="text-sm text-slate-600">{t.label}</dt>
                    <dd className="mt-1 text-3xl font-semibold">
                      {t.done} <span className="text-base font-normal text-slate-600">of {t.total}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="grid items-start gap-5 lg:grid-cols-2">
                <Card title="Progress by topic">
                  <div className="space-y-4">
                    {topics.map(({ area, done, total }) => (
                      <ProgressBar key={area} label={area} value={percent(done, total)} detail={`${done} of ${total}`} />
                    ))}
                  </div>
                </Card>
                <div className="space-y-5">
                  <Card title="Weekly study time" aside={<SampleBadge />}>
                    <ColumnChart title="Weekly study time" unit="hours" data={sample.studyHours} />
                  </Card>
                  <Card title="Activity">
                    <ActivityList activity={progress.activity.slice(0, 10)} />
                  </Card>
                </div>
              </div>
            </div>
          )
        }}
      </AsyncContent>
    </>
  )
}
