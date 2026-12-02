import { X } from 'lucide-react'
import { clearFilters, formatShortDate, hasFilters } from '../../lib/queryParams'
import type { CaseQuery } from '../../services/types'

interface Chip {
  key: string
  label: string
  remove: () => CaseQuery
}

/** Removable chips for every active filter, shown above the results. */
export default function ActiveFilters({ query, setQuery }: { query: CaseQuery; setQuery: (q: CaseQuery) => void }) {
  if (!hasFilters(query)) return null
  const q = { ...query, page: 1 }
  const chips: Chip[] = []
  const list = (field: 'advertiser' | 'challenger' | 'issues' | 'industries' | 'caseTypes' | 'programs', prefix: string) => {
    for (const v of (query[field] as string[] | undefined) ?? []) {
      chips.push({ key: `${field}:${v}`, label: `${prefix}${v}`, remove: () => ({ ...q, [field]: (query[field] as string[]).filter((x) => x !== v) }) })
    }
  }
  list('programs', '')
  list('caseTypes', '')
  list('advertiser', 'Advertiser: ')
  list('challenger', 'Challenger: ')
  if (query.product) chips.push({ key: 'product', label: `Product: ${query.product}`, remove: () => ({ ...q, product: undefined }) })
  list('issues', '')
  list('industries', '')
  if (query.from || query.to) {
    chips.push({
      key: 'date',
      label: `${query.from ? formatShortDate(query.from) : 'Any date'} – ${query.to ? formatShortDate(query.to) : 'Today'}`,
      remove: () => ({ ...q, from: undefined, to: undefined }),
    })
  }

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={() => setQuery(c.remove())}
          aria-label={`Remove filter ${c.label}`}
          className="group inline-flex items-center gap-1.5 rounded-full border border-deep/15 bg-sky-50 py-1 pl-3 pr-2 text-xs font-medium text-deep transition-colors hover:border-danger/30 hover:bg-danger/5 hover:text-danger"
        >
          {c.label}
          <X className="size-3.5 opacity-70 group-hover:opacity-100" />
        </button>
      ))}
      {chips.length > 1 && (
        <button type="button" onClick={() => setQuery({ ...clearFilters(query), page: 1 })} className="ml-1 text-xs font-semibold text-navy underline underline-offset-2 hover:text-cite">
          Clear all
        </button>
      )}
    </div>
  )
}
