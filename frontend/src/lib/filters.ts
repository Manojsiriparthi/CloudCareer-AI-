import type { Difficulty, SkillArea } from '@/types'

export interface Filters {
  query: string
  area: SkillArea | ''
  level: Difficulty | ''
}

export const noFilters: Filters = { query: '', area: '', level: '' }

/** True when an item with this text, area and level passes the filters. */
export function passes(filters: Filters, item: { text: string; area: SkillArea; level: Difficulty }) {
  return (
    item.text.toLowerCase().includes(filters.query.trim().toLowerCase()) &&
    (!filters.area || item.area === filters.area) &&
    (!filters.level || item.level === filters.level)
  )
}
