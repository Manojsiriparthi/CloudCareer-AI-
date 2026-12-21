import { describe, expect, it, vi } from 'vitest'
import { emptyProgress, loadProfile, loadProgress, saveProfile, defaultProfile } from '@/services/user-data'

describe('saved user data', () => {
  it('ignores corrupted or outdated values', () => {
    localStorage.setItem('cloudcareer.progress.v1', '{broken')
    localStorage.setItem('cloudcareer.profile.v1', '{"name":1}')
    expect(loadProgress()).toEqual(emptyProgress)
    expect(loadProfile()).toBeNull()
  })
  it('reports a refused write instead of throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    expect(saveProfile(defaultProfile('Priya'))).toBe(false)
  })
})
