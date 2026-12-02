import { useEffect } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import FiltersPanel from '../components/cases/FiltersPanel'
import QuickSearch from '../components/cases/QuickSearch'
import { ExpandedToggle, PageSizeSelect, ResultsList } from '../components/cases/ResultsView'
import { EmptyState } from '../components/ui/primitives'
import { useAsync } from '../lib/useAsync'
import { useUrlQuery } from '../lib/useUrlQuery'
import { clearFilters, hasFilters, queryToParams } from '../lib/queryParams'
import { getFilterOptions, searchCases, type FilterOptions } from '../services/caseService'
import { useAccess } from '../lib/access'

const EMPTY_OPTIONS: FilterOptions = { programs: [], caseTypes: [], issues: [], industries: [], advertisers: [], challengers: [] }

/** Case Library (home): every case, newest first, with filters. Mockup P3 page 2. */
export default function CaseLibrary() {
  const [query, setQuery] = useUrlQuery()
  // The library never runs a keyword search; that lives on /search.
  const libraryQuery = { ...query, q: undefined }
  const key = queryToParams(libraryQuery).toString()
  const result = useAsync(() => searchCases(libraryQuery), [key])
  const options = useAsync(getFilterOptions, [])
  const { canViewMonthlyReports } = useAccess()

  useEffect(() => {
    document.title = 'Case Library · BBB Online Archive'
  }, [])

  return (
    <div className="pb-4 pt-6 md:pt-10">
      <h1 className="page-title mb-6">Case Library</h1>
      <div className="mb-8 md:mb-10">
        <QuickSearch />
      </div>

      <div className="mb-6 flex flex-col gap-4 border-b border-sand pb-4 md:flex-row md:items-center md:justify-between">
        {canViewMonthlyReports ? (
          <Link to="/monthly-reports" className="btn-dark self-start rounded-md px-4 py-2">
            View Monthly Case Reports <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span className="hidden md:block" />
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 md:justify-end">
          <ExpandedToggle />
          <PageSizeSelect query={libraryQuery} setQuery={setQuery} />
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <FiltersPanel
          query={libraryQuery}
          facets={result.data?.facets}
          total={result.data?.total}
          options={options.data ?? EMPTY_OPTIONS}
          sorts={['newest', 'oldest', 'popular', 'title']}
          order={['program', 'caseType', 'advertiser', 'challenger', 'product', 'issue', 'industry', 'date']}
          openSections={['program']}
          onChange={setQuery}
        />
        <ResultsList
          result={result.data}
          loading={result.loading}
          error={result.error}
          onRetry={result.reload}
          query={libraryQuery}
          setQuery={setQuery}
          navLabel="Case Library"
          empty={
            <EmptyState title={hasFilters(libraryQuery) ? 'No cases match these filters' : 'No cases are published yet'}>
              {hasFilters(libraryQuery) && (
                <button className="link" onClick={() => setQuery(clearFilters(libraryQuery))}>Clear all filters</button>
              )}
            </EmptyState>
          }
        />
      </div>
    </div>
  )
}
