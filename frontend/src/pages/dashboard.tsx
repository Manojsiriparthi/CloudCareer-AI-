import { ArrowRight, Crown } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth-context'
import { useUserData } from '@/app/user-data-context'
import { ActivityList } from '@/components/activity-list'
import { ColumnChart } from '@/components/charts/column-chart'
import { ScoreRing } from '@/components/charts/score-ring'
import { AsyncContent } from '@/components/ui/async-content'
import { Badge, SampleBadge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/ui/page-header'
import { ProgressBar } from '@/components/ui/progress-bar'
import { useAsync } from '@/hooks/use-async'
import { percent } from '@/lib/format'
import { getCourses, getLabs, getQuestions, getRoles, getSampleDashboard } from '@/services/catalog'

async function loadDashboard() {
  const [sample, courses, labs, questions, roles] = await Promise.all([
    getSampleDashboard(),
    getCourses(),
    getLabs(),
    getQuestions(),
    getRoles(),
  ])
  return { sample, courses, labs, questions, roles }
}

const moreLink = 'inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline'

export default function DashboardPage() {
  const { user } = useAuth()
  const { profile, progress, isComplete } = useUserData()
  const state = useAsync(loadDashboard)
  const firstName = (profile.name || user?.name || '').split(' ')[0]

  return (
    <>
      <PageHeader title={`Welcome, ${firstName}`} description="Here is where you stand and what to do next." />
      <AsyncContent state={state}>
        {({ sample, courses, labs, questions, roles }) => {
          const role = roles.find((r) => r.id === profile.targetRole)
          const tasks = role?.stages.flatMap((s) => s.tasks) ?? []
          const tasksDone = tasks.filter((t) => isComplete('roadmap', t.id)).length
          const nextStage = role?.stages.find((s) => s.tasks.some((t) => !isComplete('roadmap', t.id)))
          const recommended = courses.filter((c) => !isComplete('course', c.id)).slice(0, 3)
          const labsDone = progress.completed.lab.length
          const practised = progress.completed.question.length

          return (
            <div className="grid gap-5 lg:grid-cols-3">
              <Card title="Resume score" aside={<SampleBadge />}>
                <div className="flex flex-wrap items-center gap-5">
                  <ScoreRing score={sample.resumeScore} label="Sample resume score" />
                  <div className="min-w-36 flex-1 space-y-3 text-sm text-slate-600">
                    <p>See what a full resume report will include.</p>
                    <Link to="/resume" className={moreLink}>
                      Open sample report <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  </div>
                </div>
              </Card>

              <Card title="Skill assessment" aside={<SampleBadge />} className="lg:col-span-2">
                <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {sample.skills.map((skill) => (
                    <ProgressBar key={skill.label} {...skill} />
                  ))}
                </div>
              </Card>

              <Card title="Your progress">
                <div className="space-y-4">
                  <ProgressBar label="Completed labs" value={percent(labsDone, labs.length)} detail={`${labsDone} of ${labs.length}`} />
                  <ProgressBar label="Interview questions practised" value={percent(practised, questions.length)} detail={`${practised} of ${questions.length}`} />
                  <ProgressBar label="Roadmap tasks" value={percent(tasksDone, tasks.length)} detail={`${tasksDone} of ${tasks.length}`} />
                  <Link to="/progress" className={moreLink}>
                    View all progress <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </div>
              </Card>

              <Card title="Learning roadmap" aside={<Badge tone="brand">{role?.title}</Badge>} className="lg:col-span-2">
                {nextStage ? (
                  <>
                    <p className="font-medium">Next: {nextStage.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{nextStage.outcome}</p>
                    <ul className="mt-4 space-y-2 text-sm">
                      {nextStage.tasks
                        .filter((t) => !isComplete('roadmap', t.id))
                        .map((t) => (
                          <li key={t.id} className="flex justify-between gap-4 border-t border-slate-100 pt-2">
                            {t.label}
                            <span className="shrink-0 text-slate-600">{t.hours} h</span>
                          </li>
                        ))}
                    </ul>
                  </>
                ) : (
                  <p className="text-sm">You've finished every task on this roadmap.</p>
                )}
                <Link to="/roadmap" className={`${moreLink} mt-4`}>
                  Open roadmap <ArrowRight aria-hidden className="size-4" />
                </Link>
              </Card>

              <Card title="Recommended courses" className="lg:col-span-2">
                <ul className="divide-y divide-slate-100">
                  {recommended.map((course) => (
                    <li key={course.id} className="py-3 first:pt-0">
                      <a href={course.url} target="_blank" rel="noreferrer" className="font-medium text-brand-700 hover:underline">
                        {course.title}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      <p className="mt-0.5 text-sm text-slate-600">{course.summary}</p>
                    </li>
                  ))}
                </ul>
                <Link to="/learning" className={moreLink}>
                  Browse all courses <ArrowRight aria-hidden className="size-4" />
                </Link>
              </Card>

              <Card title="Recent activity">
                <ActivityList activity={progress.activity.slice(0, 5)} />
              </Card>

              <Card title="Weekly study time" aside={<SampleBadge />} className="lg:col-span-2">
                <ColumnChart title="Weekly study time" unit="hours" data={sample.studyHours} />
              </Card>

              <section aria-labelledby="premium-card" className="brand-gradient flex flex-col items-start rounded-xl p-5 text-white">
                <Crown aria-hidden className="size-6" />
                <h2 id="premium-card" className="mt-3 text-lg font-semibold">
                  CloudCareer Premium
                </h2>
                <p className="mt-1 mb-5 text-sm">Detailed resume reports, job matching and mock interviews. Not on sale yet.</p>
                <ButtonLink to="/premium" variant="inverse" className="mt-auto">
                  Compare plans
                </ButtonLink>
              </section>
            </div>
          )
        }}
      </AsyncContent>
    </>
  )
}
