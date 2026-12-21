import { describe, expect, it } from 'vitest'
import { courses } from '@/data/courses'
import { labs } from '@/data/labs'
import { questions } from '@/data/questions'
import { roles } from '@/data/roles'

const duplicates = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i)

describe('content', () => {
  it('uses unique ids, because progress is stored by id', () => {
    for (const list of [courses, labs, questions]) expect(duplicates(list.map((item) => item.id))).toEqual([])
    for (const role of roles) expect(duplicates(role.stages.flatMap((s) => s.tasks.map((t) => t.id)))).toEqual([])
  })
  it('links to HTTPS sites only', () => {
    expect(courses.filter((c) => !c.url.startsWith('https://'))).toEqual([])
  })
})
