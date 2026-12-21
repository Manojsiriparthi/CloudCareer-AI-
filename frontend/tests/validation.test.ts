import { describe, expect, it } from 'vitest'
import { MAX_RESUME_BYTES, validateEmail, validatePassword, validateResumeFile } from '@/lib/validation'

describe('validateEmail', () => {
  it.each(['a@b.co', ' name@example.com '])('accepts %j', (email) => expect(validateEmail(email)).toBeUndefined())
  it.each(['', 'name', 'name@', 'name@host', 'a b@example.com'])('rejects %j', (email) => expect(validateEmail(email)).toBeDefined())
})

describe('validatePassword', () => {
  it('accepts a password that meets the policy', () => expect(validatePassword('LongEnough123')).toBeUndefined())
  it.each(['Short1', 'alllowercase123', 'ALLUPPERCASE123', 'NoNumbersInHere'])('rejects %j', (p) =>
    expect(validatePassword(p)).toBeDefined(),
  )
})

describe('validateResumeFile', () => {
  const file = (name: string, content: BlobPart) => new File([content], name)

  it('accepts real PDF and DOCX signatures', async () => {
    expect(await validateResumeFile(file('cv.pdf', '%PDF-1.7'))).toBeUndefined()
    expect(await validateResumeFile(file('CV.DOCX', 'PK\x03\x04rest'))).toBeUndefined()
  })
  it('rejects a renamed file', async () => {
    expect(await validateResumeFile(file('cv.pdf', 'MZ program'))).toMatch(/valid PDF/)
  })
  it('rejects other types, empty files and large files', async () => {
    expect(await validateResumeFile(file('cv.exe', '%PDF'))).toMatch(/PDF or DOCX/)
    expect(await validateResumeFile(file('cv.pdf', ''))).toMatch(/empty/)
    expect(await validateResumeFile(file('cv.pdf', new Uint8Array(MAX_RESUME_BYTES + 1)))).toMatch(/5 MB/)
  })
})
