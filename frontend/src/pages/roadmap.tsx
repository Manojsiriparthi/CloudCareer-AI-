import { useUserData } from '@/app/user-data-context'
import { Alert } from '@/components/ui/alert'
import { AsyncContent } from '@/components/ui/async-content'
import { Card } from '@/components/ui/card'
import { SelectField } from '@/components/ui/field'
import { PageHeader } from '@/components/ui/page-header'
import { ProgressBar } from '@/components/ui/progress-bar'
import { useAsync } from '@/hooks/use-async'
import { percent } from '@/lib/format'
import { getRoles } from '@/services/catalog'
import type { RoleId } from '@/types'

const hourOptions = [3, 6, 10, 15, 20]

export default function RoadmapPage() {
  const { profile, updateProfile, isComplete, setComplete } = useUserData()
  const state = useAsync(getRoles)

  return (
    <>
      <PageHeader title="Career Roadmap" description="A study order for your target role. Time estimates are approximate." />
      <AsyncContent state={state}>
        {(roles) => {
          const role = roles.find((r) => r.id === profile.targetRole)
          if (!role) return null
          const tasks = role.stages.flatMap((s) => s.tasks)
          const open = tasks.filter((t) => !isComplete('roadmap', t.id))
          const hoursLeft = open.reduce((sum, t) => sum + t.hours, 0)
          const weeks = Math.ceil(hoursLeft / profile.weeklyHours)
          // Keep a custom value from the profile page selectable.
          const hours = [...new Set([...hourOptions, profile.weeklyHours])].sort((a, b) => a - b)
          return (
            <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
              <Card title="Your plan" className="lg:sticky lg:top-8">
                <div className="space-y-4">
                  <SelectField
                    label="Target role"
                    hint={role.description}
                    value={role.id}
                    onChange={(e) => updateProfile({ ...profile, targetRole: e.target.value as RoleId })}
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </SelectField>
                  <SelectField
                    label="Study time"
                    value={profile.weeklyHours}
                    onChange={(e) => updateProfile({ ...profile, weeklyHours: Number(e.target.value) })}
                  >
                    {hours.map((h) => (
                      <option key={h} value={h}>
                        {h} hours a week
                      </option>
                    ))}
                  </SelectField>
                  <ProgressBar
                    label="Tasks done"
                    value={percent(tasks.length - open.length, tasks.length)}
                    detail={`${tasks.length - open.length} of ${tasks.length}`}
                  />
                  {hoursLeft > 0 ? (
                    <p className="text-sm text-slate-700">
                      About <strong>{hoursLeft} hours</strong> left, or {weeks} {weeks === 1 ? 'week' : 'weeks'} at this pace.
                    </p>
                  ) : (
                    <Alert tone="success">You've finished this roadmap.</Alert>
                  )}
                </div>
              </Card>
              <ol className="space-y-4">
                {role.stages.map((stage, index) => (
                  <li key={stage.id} className="rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="font-semibold">
                      {index + 1}. {stage.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">{stage.outcome}</p>
                    <ul className="mt-4 space-y-3">
                      {stage.tasks.map((task) => (
                        <li key={task.id} className="flex items-start justify-between gap-4 text-sm">
                          <label className="flex gap-3">
                            <input
                              type="checkbox"
                              checked={isComplete('roadmap', task.id)}
                              onChange={(e) => setComplete('roadmap', task.id, task.label, e.target.checked)}
                              className="size-5 shrink-0 accent-brand-600"
                            />
                            {task.label}
                          </label>
                          <span className="shrink-0 text-slate-600">{task.hours} h</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          )
        }}
      </AsyncContent>
    </>
  )
}
