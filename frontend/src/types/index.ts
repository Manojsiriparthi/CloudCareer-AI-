export type SkillLevel = 0 | 1 | 2 | 3 | 4 | 5
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export type SkillArea =
  | 'AWS'
  | 'Linux'
  | 'Networking'
  | 'Terraform'
  | 'Containers'
  | 'Kubernetes'
  | 'CI/CD'
  | 'Observability'
  | 'SRE'

export interface User {
  id: string
  name: string
  email: string
  roles: ('member' | 'admin')[]
}

export interface Profile {
  name: string
  headline: string
  city: string
  yearsExperience: number
  currentRole: string
  targetRole: RoleId
  weeklyHours: number
  skills: string[]
}

export type RoleId = 'cloud' | 'devops' | 'platform' | 'sre'

export interface Course {
  id: string
  title: string
  provider: string
  summary: string
  area: SkillArea
  level: Difficulty
  url: string
}

export interface Lab {
  id: string
  title: string
  summary: string
  area: SkillArea
  level: Difficulty
  minutes: number
  cost: string
  prerequisites: string[]
  steps: { title: string; detail: string; command?: string }[]
  cleanup: string
}

export interface InterviewQuestion {
  id: string
  area: SkillArea
  difficulty: Difficulty
  question: string
  answer: string
  followUps: string[]
}

export interface RoadmapStage {
  id: string
  title: string
  outcome: string
  tasks: { id: string; label: string; hours: number }[]
}

export interface Role {
  id: RoleId
  title: string
  description: string
  stages: RoadmapStage[]
}

export interface ResumeReport {
  score: number
  summary: string
  sections: { label: string; score: number }[]
  strengths: string[]
  gaps: string[]
  rewrites: { original: string; suggested: string }[]
}

export interface JobMatch {
  score: number
  matched: string[]
  missing: string[]
}

export type ActivityKind = 'course' | 'lab' | 'question' | 'roadmap'

export interface Activity {
  kind: ActivityKind
  itemId: string
  label: string
  at: string
}

/** Everything the user has marked complete, keyed by kind. */
export interface Progress {
  completed: Record<ActivityKind, string[]>
  labSteps: Record<string, number[]>
  activity: Activity[]
}
