import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { defaultProfile, loadProfile, loadProgress, saveProfile, saveProgress } from '@/services/user-data'
import type { ActivityKind, Profile, Progress } from '@/types'
import { useAuth } from './auth-context'

interface UserDataValue {
  profile: Profile
  progress: Progress
  /** Returns false when the browser refused to save. */
  updateProfile: (profile: Profile) => boolean
  isComplete: (kind: ActivityKind, id: string) => boolean
  setComplete: (kind: ActivityKind, id: string, label: string, complete: boolean) => void
  toggleLabStep: (lab: { id: string; title: string; steps: unknown[] }, step: number) => void
}

const MAX_ACTIVITY = 30
const UserDataContext = createContext<UserDataValue | null>(null)

function withCompletion(progress: Progress, kind: ActivityKind, itemId: string, label: string, complete: boolean): Progress {
  const others = progress.completed[kind].filter((id) => id !== itemId)
  const activity = progress.activity.filter((a) => !(a.kind === kind && a.itemId === itemId))
  return {
    ...progress,
    completed: { ...progress.completed, [kind]: complete ? [...others, itemId] : others },
    activity: complete
      ? [{ kind, itemId, label, at: new Date().toISOString() }, ...activity].slice(0, MAX_ACTIVITY)
      : activity,
  }
}

const load = (account: string) => ({ account, profile: loadProfile(account), progress: loadProgress(account) })

export function UserDataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const account = user?.email ?? ''
  const [data, setData] = useState(() => load(account))
  // A different person signed in: show their own saved data, not the last person's.
  if (data.account !== account) setData(load(account))
  const { profile: savedProfile, progress } = data

  const setProgress = useCallback((update: (current: Progress) => Progress) => {
    setData((current) => ({ ...current, progress: update(current.progress) }))
  }, [])

  useEffect(() => {
    if (account) saveProgress(account, progress)
  }, [account, progress])

  const updateProfile = useCallback(
    (next: Profile) => {
      setData((current) => ({ ...current, profile: next }))
      return saveProfile(account, next)
    },
    [account],
  )

  const setComplete = useCallback<UserDataValue['setComplete']>((kind, id, label, complete) => {
    setProgress((current) => withCompletion(current, kind, id, label, complete))
  }, [setProgress])

  const toggleLabStep = useCallback<UserDataValue['toggleLabStep']>((lab, step) => {
    setProgress((current) => {
      const done = current.labSteps[lab.id] ?? []
      const next = done.includes(step) ? done.filter((s) => s !== step) : [...done, step]
      const updated = { ...current, labSteps: { ...current.labSteps, [lab.id]: next } }
      const complete = next.length === lab.steps.length
      return complete === current.completed.lab.includes(lab.id)
        ? updated
        : withCompletion(updated, 'lab', lab.id, lab.title, complete)
    })
  }, [setProgress])

  const value = useMemo<UserDataValue>(
    () => ({
      profile: savedProfile ?? defaultProfile(user?.name),
      progress,
      updateProfile,
      isComplete: (kind, id) => progress.completed[kind].includes(id),
      setComplete,
      toggleLabStep,
    }),
    [savedProfile, user, progress, updateProfile, setComplete, toggleLabStep],
  )
  return <UserDataContext value={value}>{children}</UserDataContext>
}

export function useUserData() {
  const value = use(UserDataContext)
  if (!value) throw new Error('useUserData must be used inside UserDataProvider')
  return value
}
