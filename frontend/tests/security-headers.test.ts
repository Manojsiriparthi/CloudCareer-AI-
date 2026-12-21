import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { contentSecurityPolicy } from '../security-headers'

it('matches the policy that Terraform deploys to CloudFront', () => {
  const variables = readFileSync('../infrastructure/modules/cloudfront/variables.tf', 'utf8')
  expect(variables).toContain(`"${contentSecurityPolicy}"`)
})
