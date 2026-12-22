import { isRecord, isStringArray, readJson, writeJson } from '@/lib/storage'
import type { ActivityKind, Profile, Progress } from '@/types'

/**
 * Profile and progress live in this browser until the Phase 2 APIs exist. They are
 * saved per account, so someone else signing in on the same browser starts fresh.
 */
const profileKey = (account: string) => `cloudcareer.profile.v2:${account.toLowerCase()}`
const progressKey = (account: string) => `cloudcareer.progress.v2:${account.toLowerCase()}`

export const emptyProgress: Progress = {
  completed: { course: [], lab: [], question: [], roadmap: [] },
  labSteps: {},
  activity: [],
}

export const defaultProfile = (name = ''): Profile => ({
  name,
  headline: '',
  city: '',
  yearsExperience: 0,
  currentRole: '',
  targetRole: 'devops',
  weeklyHours: 6,
  skills: [],
})

const isProfile = (value: unknown): value is Profile =>
  isRecord(value) &&
  ['name', 'headline', 'city', 'currentRole'].every((key) => typeof value[key] === 'string') &&
  ['yearsExperience', 'weeklyHours'].every((key) => typeof value[key] === 'number') &&
  ['cloud', 'devops', 'platform', 'sre'].includes(value.targetRole as string) &&
  isStringArray(value.skills)

const kinds: ActivityKind[] = ['course', 'lab', 'question', 'roadmap']

const isProgress = (value: unknown): value is Progress =>
  isRecord(value) &&
  isRecord(value.completed) &&
  kinds.every((kind) => isStringArray((value.completed as Record<string, unknown>)[kind])) &&
  isRecord(value.labSteps) &&
  Object.values(value.labSteps).every((steps) => Array.isArray(steps) && steps.every(Number.isInteger)) &&
  Array.isArray(value.activity) &&
  value.activity.every((a) => isRecord(a) && typeof a.label === 'string' && typeof a.at === 'string')

export const loadProfile = (account: string) => readJson(localStorage, profileKey(account), isProfile)
export const saveProfile = (account: string, profile: Profile) => writeJson(localStorage, profileKey(account), profile)
export const loadProgress = (account: string) => readJson(localStorage, progressKey(account), isProgress) ?? emptyProgress
export const saveProgress = (account: string, progress: Progress) => writeJson(localStorage, progressKey(account), progress)
