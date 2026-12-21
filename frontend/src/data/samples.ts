import type { ResumeReport } from '@/types'

/**
 * Invented values that show how a finished feature will look. Every place that
 * renders them must also show <SampleBadge />.
 */
export const sampleReport: ResumeReport = {
  score: 72,
  summary:
    'A cloud engineer with hands-on AWS and Terraform work. The resume lists tools clearly but says little about outcomes, and Kubernetes experience is thin for a DevOps role.',
  sections: [
    { label: 'AWS services', score: 82 },
    { label: 'Terraform', score: 78 },
    { label: 'Linux and networking', score: 74 },
    { label: 'Experience bullets', score: 58 },
    { label: 'Kubernetes', score: 41 },
  ],
  strengths: ['Clear AWS service experience', 'Terraform used in more than one project', 'Well-organised skills section'],
  gaps: [
    'No measured results in experience bullets',
    'Kubernetes appears only in the skills list',
    'No monitoring or on-call work described',
  ],
  rewrites: [
    {
      original: 'Worked on AWS infrastructure using Terraform.',
      suggested: 'Designed and maintained reusable Terraform modules for AWS infrastructure, improving deployment consistency.',
    },
    {
      original: 'Responsible for Jenkins jobs.',
      suggested: 'Built and maintained Jenkins pipelines that test and deploy application changes.',
    },
  ],
}

export const sampleDashboard = {
  resumeScore: sampleReport.score,
  skills: [
    { label: 'AWS', value: 78 },
    { label: 'Terraform', value: 70 },
    { label: 'Linux', value: 66 },
    { label: 'CI/CD', value: 55 },
    { label: 'Observability', value: 42 },
    { label: 'Kubernetes', value: 35 },
  ],
  studyHours: [
    { label: 'Week 1', value: 3 },
    { label: 'Week 2', value: 5 },
    { label: 'Week 3', value: 4 },
    { label: 'Week 4', value: 7 },
    { label: 'Week 5', value: 6 },
    { label: 'Week 6', value: 8 },
  ],
}

export const sampleAdmin = {
  tiles: [
    { label: 'Registered users', value: '1,240' },
    { label: 'Resumes analysed', value: '860' },
    { label: 'Premium members', value: '96' },
    { label: 'Failed analyses', value: '7' },
  ],
  signups: [
    { label: 'Month 1', value: 120 },
    { label: 'Month 2', value: 165 },
    { label: 'Month 3', value: 190 },
    { label: 'Month 4', value: 240 },
    { label: 'Month 5', value: 225 },
    { label: 'Month 6', value: 300 },
  ],
  users: [
    { name: 'Sample user A', email: 'user-a@example.com', plan: 'Free', status: 'Active' },
    { name: 'Sample user B', email: 'user-b@example.com', plan: 'Premium', status: 'Active' },
    { name: 'Sample user C', email: 'user-c@example.com', plan: 'Free', status: 'Email not verified' },
    { name: 'Sample user D', email: 'user-d@example.com', plan: 'Premium', status: 'Suspended' },
  ],
}
