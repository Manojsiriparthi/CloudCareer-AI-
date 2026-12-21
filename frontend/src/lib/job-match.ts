import type { JobMatch } from '@/types'

/** Canonical skill name to the phrases that count as a mention of it. */
const SKILL_ALIASES: Record<string, string[]> = {
  AWS: ['aws', 'amazon web services'],
  EC2: ['ec2'],
  S3: ['s3'],
  VPC: ['vpc'],
  IAM: ['iam'],
  Lambda: ['lambda', 'serverless'],
  ECS: ['ecs', 'fargate'],
  EKS: ['eks'],
  CloudFormation: ['cloudformation'],
  CloudWatch: ['cloudwatch'],
  Terraform: ['terraform'],
  Ansible: ['ansible'],
  Docker: ['docker', 'containers', 'containerization', 'containerisation'],
  Kubernetes: ['kubernetes', 'k8s'],
  Helm: ['helm'],
  'Argo CD': ['argo cd', 'argocd', 'gitops'],
  Jenkins: ['jenkins'],
  'GitHub Actions': ['github actions'],
  'GitLab CI': ['gitlab ci', 'gitlab-ci', 'gitlab ci/cd'],
  Git: ['git'],
  Linux: ['linux', 'unix', 'rhel', 'ubuntu'],
  Bash: ['bash', 'shell scripting', 'shell script'],
  Python: ['python'],
  Go: ['golang', 'go language'],
  Networking: ['networking', 'tcp/ip', 'dns', 'load balancing', 'load balancer', 'load balancers'],
  Prometheus: ['prometheus'],
  Grafana: ['grafana'],
  Datadog: ['datadog'],
  'ELK Stack': ['elk', 'elasticsearch', 'opensearch', 'kibana'],
  'SLOs and error budgets': ['slo', 'slos', 'sli', 'slis', 'error budget', 'error budgets'],
  'Incident response': ['incident response', 'incident management', 'on-call', 'on call', 'oncall'],
}

export const KNOWN_SKILLS = Object.keys(SKILL_ALIASES)

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const mentions = (text: string, phrase: string) =>
  new RegExp(`(^|[^a-z0-9])${escapeRegExp(phrase)}(?![a-z0-9])`).test(text)

export function extractSkills(text: string): string[] {
  const normalised = text.toLowerCase().replace(/\s+/g, ' ')
  return KNOWN_SKILLS.filter((skill) => SKILL_ALIASES[skill]?.some((alias) => mentions(normalised, alias)))
}

/** Keyword overlap between a job description and the user's own skills. Null if no known skill is mentioned. */
export function matchJob(description: string, userSkills: string[]): JobMatch | null {
  const required = extractSkills(description)
  if (required.length === 0) return null

  const owned = new Set(userSkills.flatMap((skill) => [skill.toLowerCase(), ...extractSkills(skill).map((s) => s.toLowerCase())]))
  const matched = required.filter((skill) => owned.has(skill.toLowerCase()))
  const missing = required.filter((skill) => !owned.has(skill.toLowerCase()))
  return { score: Math.round((matched.length / required.length) * 100), matched, missing }
}
