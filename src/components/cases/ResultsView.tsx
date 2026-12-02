import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Maximize2 } from 'lucide-react'
import CaseCard from './CaseCard'
import ActiveFilters from './ActiveFilters'
import { ErrorState, InfoTip, Pagination, Select, Toggle } from '../ui/primitives'
import { PAGE_SIZES } from '../../lib/queryParams'
import { usePrefsStore, useResultsNav } from '../../stores/uiStore'
import type { CaseQuery, CaseSearchResult } from '../../services/types'

export function ExpandedToggle() {
  const { expanded, setExpanded } = usePrefsStore()
  return (
    <div className="flex items-center gap-2 text-[13px] text-ink">
      <Maximize2 className="size-3.5" aria-hidden />
      <label htmlFor="expanded-view">Expanded View</label>
      <InfoTip label="About expanded view">Expanded view shows case details, highlights and key takeaways under each result. Compact view shows titles only.</InfoTip>
      <Toggle id="expanded-view" label="Expanded view" checked={expanded} onChange={setExpanded} />
    </div>
  )
}

export function PageSizeSelect({ query, setQuery }: { query: CaseQuery; setQuery: (q: CaseQuery) => void }) {
  const setPageSize = usePrefsStore((s) => s.setPageSize)
  return (
    <div className="flex items-center gap-2 text-[13px] text-ink">
      <label htmlFor="page-size" className="whitespace-nowrap">Results Per Page:</label>
      <Select
        id="page-size"
        className="w-20"
        value={query.pageSize ?? 10}
        onChange={(e) => {
          const n = Number(e.target.value)
          setPageSize(n)
          setQuery({ ...query, pageSize: n, page: 1 })
        }}
      >
        {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
      </Select>
    </div>
  )
}

interface ResultsListProps {
  result: CaseSearchResult | undefined
  loading: boolean
  error: Error | undefined
  onRetry: () => void
  query: CaseQuery
  setQuery: (q: CaseQuery) => void
  showDocuments?: boolean
  navLabel: string
  empty: ReactNode
}

export function ResultsList({ result, loading, error, onRetry, query, setQuery, showDocuments, navLabel, empty }: ResultsListProps) {
  const expanded = usePrefsStore((s) => s.expanded)
  const setResults = useResultsNav((s) => s.setResults)
  const location = useLocation()

  if (error) return <div className="min-w-0 flex-1"><ErrorState message={error.message} onRetry={onRetry} /></div>
  if (!result) return <div className="min-w-0 flex-1"><ResultsSkeleton /></div>

  const rememberResults = () => setResults(result.allIds, `${location.pathname}${location.search}`, navLabel)
  const from = (result.page - 1) * result.pageSize + 1
  const to = Math.min(result.total, result.page * result.pageSize)

  return (
    <div className="relative min-w-0 flex-1" aria-busy={loading}>
      <ActiveFilters query={query} setQuery={setQuery} />
      <p className="mb-3 text-[13px] text-muted" aria-live="polite">
        {result.total ? <>Showing <strong className="font-semibold text-ink">{from}–{to}</strong> of <strong className="font-semibold text-ink">{result.total.toLocaleString()}</strong> cases</> : 'No cases'}
      </p>
      {result.total === 0 ? (
        empty
      ) : (
        <div className={`space-y-4 transition-opacity duration-200 ${loading ? 'pointer-events-none opacity-50' : ''}`}>
          {result.hits.map((h) => (
            <CaseCard key={h.case.id} hit={h} terms={result.terms} expanded={expanded} showDocuments={showDocuments} onOpen={rememberResults} />
          ))}
        </div>
      )}
      <Pagination page={result.page} pageCount={result.pageCount} onPage={(page) => {
          setQuery({ ...query, page })
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }} />
    </div>
  )
}


/** Placeholder cards shown while the first page of results loads. */
export function ResultsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading cases" className="space-y-4">
      <div className="mb-3 h-4 w-40 animate-pulse rounded bg-sand" />
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-sand-300">
          <div className="h-8 w-28 rounded-br-xl bg-sand" />
          <div className="animate-pulse space-y-3 px-5 py-4">
            <div className="h-5 w-4/5 rounded bg-sand" />
            <div className="h-5 w-2/5 rounded bg-sand" />
            <div className="h-3 w-1/3 rounded bg-sand-50" />
            <div className="flex justify-between pt-2">
              <div className="h-6 w-28 rounded-full bg-sand-50" />
              <div className="flex gap-2"><div className="h-7 w-16 rounded bg-sand" /><div className="h-7 w-20 rounded bg-sand" /><div className="h-7 w-24 rounded bg-sand" /></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
