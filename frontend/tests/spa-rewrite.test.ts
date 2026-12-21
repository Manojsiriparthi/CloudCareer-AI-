import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const source = readFileSync('../infrastructure/modules/cloudfront/functions/spa-rewrite.js', 'utf8')
const handler = new Function(`${source}; return handler`)() as (event: { request: { uri: string } }) => { uri: string }

it.each([
  ['/', '/index.html'],
  ['/dashboard', '/index.html'],
  ['/labs/linux-triage', '/index.html'],
  ['/labs/', '/index.html'],
  ['/assets/index-abc.js', '/assets/index-abc.js'],
  ['/assets/missing.js', '/assets/missing.js'],
  ['/favicon.svg', '/favicon.svg'],
])('rewrites %s to %s', (uri, expected) => {
  expect(handler({ request: { uri } }).uri).toBe(expected)
})
