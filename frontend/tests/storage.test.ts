import { describe, expect, it, vi } from 'vitest'
import { emptyProgress, loadProfile, loadProgress, saveProfile, defaultProfile } from '@/services/user-data'

describe('saved user data', () => {
  it('ignores corrupted or outdated values', () => {
    localStorage.setItem('cloudcareer.progress.v2:priya@example.com', '{broken')
    localStorage.setItem('cloudcareer.profile.v2:priya@example.com', '{"name":1}')
    expect(loadProgress('priya@example.com')).toEqual(emptyProgress)
    expect(loadProfile('priya@example.com')).toBeNull()
  })
  it('reports a refused write instead of throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    expect(saveProfile('priya@example.com', defaultProfile('Priya'))).toBe(false)
  })
  it('keeps each account separate', () => {
    saveProfile('priya@example.com', defaultProfile('Priya'))
    expect(loadProfile('PRIYA@example.com')?.name).toBe('Priya')
    expect(loadProfile('arjun@example.com')).toBeNull()
  })
})
