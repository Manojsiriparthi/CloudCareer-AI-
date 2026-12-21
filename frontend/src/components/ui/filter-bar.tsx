import { noFilters, type Filters } from '@/lib/filters'
import type { Difficulty, SkillArea } from '@/types'
import { Button } from './button'
import { EmptyState } from './empty-state'

const levels: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced']

interface FilterBarProps {
  filters: Filters
  areas: SkillArea[]
  /** Plural noun for what is being filtered, such as "courses". */
  noun: string
  resultCount: number
  onChange: (filters: Filters) => void
}

export function FilterBar({ filters, areas, noun, resultCount, onChange }: FilterBarProps) {
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label={`Search ${noun}`}
          placeholder={`Search ${noun}`}
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          className="field sm:max-w-xs"
        />
        <select aria-label="Topic" value={filters.area} onChange={(e) => onChange({ ...filters, area: e.target.value as Filters['area'] })} className="field w-auto">
          <option value="">All topics</option>
          {[...new Set(areas)].map((area) => (
            <option key={area}>{area}</option>
          ))}
        </select>
        <select aria-label="Level" value={filters.level} onChange={(e) => onChange({ ...filters, level: e.target.value as Filters['level'] })} className="field w-auto">
          <option value="">All levels</option>
          {levels.map((level) => (
            <option key={level}>{level}</option>
          ))}
        </select>
        <p role="status" className="text-sm text-slate-600">
          {resultCount} {resultCount === 1 ? 'result' : 'results'}
        </p>
      </div>
      {resultCount === 0 && (
        <EmptyState title={`No ${noun} match`}>
          <Button variant="secondary" onClick={() => onChange(noFilters)}>
            Clear filters
          </Button>
        </EmptyState>
      )}
    </>
  )
}
