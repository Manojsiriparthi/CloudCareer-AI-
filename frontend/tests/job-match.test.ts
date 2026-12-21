import { describe, expect, it } from 'vitest'
import { extractSkills, matchJob } from '@/lib/job-match'

describe('extractSkills', () => {
  it('recognises aliases', () => {
    expect(extractSkills('Run K8s, write shell scripts; on-call rota')).toEqual(['Kubernetes', 'Incident response'])
    expect(extractSkills('Amazon Web Services (EC2/S3)')).toEqual(['AWS', 'EC2', 'S3'])
  })
  it('does not match inside other words', () => {
    expect(extractSkills('digital laws, good ideas, legit')).toEqual([])
  })
})

describe('matchJob', () => {
  it('splits required skills into matched and missing', () => {
    expect(matchJob('Terraform, Docker, Kubernetes and Linux', ['Terraform', 'k8s'])).toEqual({
      score: 50,
      matched: ['Terraform', 'Kubernetes'],
      missing: ['Docker', 'Linux'],
    })
  })
  it('returns null when no known skill is mentioned', () => {
    expect(matchJob('Pastry chef', ['AWS'])).toBeNull()
  })
})
