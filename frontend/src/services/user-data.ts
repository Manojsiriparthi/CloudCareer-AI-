import { isRecord, isStringArray, readJson, writeJson } from '@/lib/storage'
import type { ActivityKind, Profile, Progress } from '@/types'

/** Profile and progress live in this browser until the Phase 2 APIs exist. */
const PROFILE_KEY = 'cloudcareer.profile.v1'
const PROGRESS_KEY = 'cloudcareer.progress.v1'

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

export const loadProfile = () => readJson(localStorage, PROFILE_KEY, isProfile)
export const saveProfile = (profile: Profile) => writeJson(localStorage, PROFILE_KEY, profile)
export const loadProgress = () => readJson(localStorage, PROGRESS_KEY, isProgress) ?? emptyProgress
export const saveProgress = (progress: Progress) => writeJson(localStorage, PROGRESS_KEY, progress)
