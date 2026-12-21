import { X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useAuth } from '@/app/auth-context'
import { useUserData } from '@/app/user-data-context'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SelectField, TextField } from '@/components/ui/field'
import { PageHeader } from '@/components/ui/page-header'
import { KNOWN_SKILLS } from '@/lib/job-match'
import { validateRequired } from '@/lib/validation'
import type { RoleId } from '@/types'

const roleOptions: { id: RoleId; label: string }[] = [
  { id: 'cloud', label: 'AWS Cloud Engineer' },
  { id: 'devops', label: 'DevOps Engineer' },
  { id: 'platform', label: 'Platform Engineer' },
  { id: 'sre', label: 'Site Reliability Engineer' },
]

const inRange = (value: string, min: number, max: number) => value.trim() !== '' && Number(value) >= min && Number(value) <= max

export default function ProfilePage() {
  const { user } = useAuth()
  const { profile, updateProfile } = useUserData()
  const [form, setForm] = useState(() => ({
    ...profile,
    yearsExperience: String(profile.yearsExperience),
    weeklyHours: String(profile.weeklyHours),
  }))
  const [skill, setSkill] = useState('')
  const [errors, setErrors] = useState<{ name?: string; years?: string; hours?: string }>({})
  const [result, setResult] = useState<'saved' | 'failed'>()

  const set = (change: Partial<typeof form>) => {
    setForm((current) => ({ ...current, ...change }))
    setResult(undefined)
  }

  function addSkill() {
    const typed = skill.trim()
    if (!typed) return
    const name = KNOWN_SKILLS.find((s) => s.toLowerCase() === typed.toLowerCase()) ?? typed
    if (!form.skills.includes(name)) set({ skills: [...form.skills, name] })
    setSkill('')
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const next = {
      name: validateRequired(form.name, 'Enter your name.'),
      years: inRange(form.yearsExperience, 0, 50) ? undefined : 'Enter a number from 0 to 50.',
      hours: inRange(form.weeklyHours, 1, 60) ? undefined : 'Enter a number from 1 to 60.',
    }
    setErrors(next)
    if (next.name || next.years || next.hours) return
    const saved = updateProfile({
      ...form,
      name: form.name.trim(),
      yearsExperience: Number(form.yearsExperience),
      weeklyHours: Number(form.weeklyHours),
    })
    setResult(saved ? 'saved' : 'failed')
  }

  return (
    <>
      <PageHeader title="Profile" description="Your target role, weekly hours and skills shape your roadmap and job matches." />
      <form noValidate onSubmit={submit} className="space-y-5">
        <Card title="About you">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Full name" autoComplete="name" value={form.name} error={errors.name} onChange={(e) => set({ name: e.target.value })} />
            <TextField label="Email" type="email" value={user?.email ?? ''} readOnly hint="From your sign-in." />
            <TextField label="Headline" placeholder="Cloud engineer moving into SRE" value={form.headline} onChange={(e) => set({ headline: e.target.value })} />
            <TextField label="City" autoComplete="address-level2" placeholder="Hyderabad" value={form.city} onChange={(e) => set({ city: e.target.value })} />
          </div>
        </Card>
        <Card title="Career goal">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Current role" autoComplete="organization-title" value={form.currentRole} onChange={(e) => set({ currentRole: e.target.value })} />
            <SelectField label="Target role" value={form.targetRole} onChange={(e) => set({ targetRole: e.target.value as RoleId })}>
              {roleOptions.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.label}
                </option>
              ))}
            </SelectField>
            <TextField label="Years of experience" type="number" min={0} max={50} step={0.5} value={form.yearsExperience} error={errors.years} onChange={(e) => set({ yearsExperience: e.target.value })} />
            <TextField label="Study hours per week" type="number" min={1} max={60} value={form.weeklyHours} error={errors.hours} onChange={(e) => set({ weeklyHours: e.target.value })} />
          </div>
        </Card>
        <Card title="Skills">
          <div className="flex items-end gap-3">
            <div className="flex-1 sm:max-w-xs">
              <TextField
                label="Add a skill"
                list="known-skills"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return
                  e.preventDefault()
                  addSkill()
                }}
              />
            </div>
            <datalist id="known-skills">
              {KNOWN_SKILLS.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            <Button variant="secondary" onClick={addSkill}>
              Add
            </Button>
          </div>
          {form.skills.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {form.skills.map((name) => (
                <li key={name} className="flex items-center gap-1 rounded-md bg-brand-50 pl-2.5 text-sm text-brand-700">
                  {name}
                  <button type="button" aria-label={`Remove ${name}`} onClick={() => set({ skills: form.skills.filter((s) => s !== name) })} className="grid size-8 place-items-center rounded-md hover:bg-brand-100">
                    <X aria-hidden className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-600">No skills added yet. Add the ones you could discuss in an interview.</p>
          )}
        </Card>
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit">Save profile</Button>
          {result === 'saved' && <Alert tone="success">Profile saved in this browser.</Alert>}
          {result === 'failed' && <Alert tone="error">Your browser blocked saving. Changes last until you close this tab.</Alert>}
        </div>
      </form>
    </>
  )
}
