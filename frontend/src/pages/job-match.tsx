import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useUserData } from '@/app/user-data-context'
import { ScoreRing } from '@/components/charts/score-ring'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { TextAreaField } from '@/components/ui/field'
import { PageHeader } from '@/components/ui/page-header'
import { matchJob } from '@/lib/job-match'
import type { JobMatch } from '@/types'

function SkillList({ title, skills, empty, tone }: { title: string; skills: string[]; empty: string; tone: 'success' | 'neutral' }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">
        {title} ({skills.length})
      </h3>
      {skills.length === 0 && <p className="text-sm text-slate-600">{empty}</p>}
      <ul className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <li key={s}>
            <Badge tone={tone}>{s}</Badge>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function JobMatchPage() {
  const { profile } = useUserData()
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string>()
  const [result, setResult] = useState<JobMatch | null>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    const match = matchJob(description, profile.skills)
    setResult(match)
    if (match) setError(undefined)
    else if (description.trim()) setError('We found no cloud or DevOps skills in this text. Paste the full requirements section.')
    else setError('Paste a job description first.')
  }

  return (
    <>
      <PageHeader title="Job Description Matcher" description="Compare the skills a job asks for with the skills on your profile." />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title="Job description">
          <form noValidate onSubmit={submit} className="space-y-4">
            <TextAreaField
              label="Paste the full description"
              rows={12}
              maxLength={20000}
              value={description}
              error={error}
              onChange={(e) => {
                setDescription(e.target.value)
                setResult(null)
              }}
            />
            <Button type="submit">Compare skills</Button>
          </form>
        </Card>
        <Card title="Result">
          {profile.skills.length === 0 && (
            <div className="mb-4">
              <Alert>
                Your profile has no skills yet, so nothing can match.{' '}
                <Link to="/profile" className="font-medium text-brand-700 underline">
                  Add your skills
                </Link>
              </Alert>
            </div>
          )}
          <div aria-live="polite">
            {result ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-5">
                  <ScoreRing score={result.score} label="Skill overlap" />
                  <p className="min-w-40 flex-1 text-sm text-slate-700">
                    You list {result.matched.length} of the {result.matched.length + result.missing.length} skills we found in this description.
                  </p>
                </div>
                <SkillList title="Matching skills" skills={result.matched} empty="None yet." tone="success" />
                <SkillList title="Missing from your profile" skills={result.missing} empty="Nothing missing." tone="neutral" />
              </div>
            ) : (
              <p className="text-sm text-slate-600">Paste a description and compare to see matching and missing skills.</p>
            )}
          </div>
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-600">
            This is a keyword comparison that runs in your browser, not an AI review. It doesn't predict whether you'll be hired.
          </p>
        </Card>
      </div>
    </>
  )
}
