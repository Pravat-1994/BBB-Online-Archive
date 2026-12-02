import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { BookmarkCheck, BookmarkPlus, Search } from 'lucide-react'
import FiltersPanel from '../components/cases/FiltersPanel'
import { ExpandedToggle, PageSizeSelect, ResultsList } from '../components/cases/ResultsView'
import { EmptyState } from '../components/ui/primitives'
import { useAsync } from '../lib/useAsync'
import { useUrlQuery } from '../lib/useUrlQuery'
import { clearFilters, describeQuery, hasFilters, paramsToQuery, queryToParams } from '../lib/queryParams'
import { getFilterOptions, searchCases, type FilterOptions } from '../services/caseService'
import { useBookmarkStore } from '../stores/bookmarkStore'
import { useModal, usePrefsStore } from '../stores/uiStore'
import type { CaseQuery } from '../services/types'

const EMPTY_OPTIONS: FilterOptions = { programs: [], caseTypes: [], issues: [], industries: [], advertisers: [], challengers: [] }

/** Wrap a keyword query in curly quotes unless it already has its own quotes. */
function quoted(q: string) {
  return q.includes('"') ? q : `“${q}”`
}

/** Saved-search identity: the query without paging/page-size. */
function searchKey(q: CaseQuery) {
  const p = queryToParams({ ...q, page: undefined, pageSize: undefined })
  p.sort()
  return p.toString()
}

/** Keyword Search results. Mockup P3 pages 5 (expanded) and 6 (compact). */
export default function SearchResults() {
  const [query, setQuery] = useUrlQuery()
  const navigate = useNavigate()
  const key = queryToParams(query).toString()
  const result = useAsync(() => searchCases(query), [key])
  const options = useAsync(getFilterOptions, [])
  const open = useModal((s) => s.open)
  const savedSearches = useBookmarkStore((s) => s.savedSearches)
  const thisKey = searchKey(query)
  const saved = savedSearches.some((s) => searchKey(paramsToQuery(new URLSearchParams(s.query))) === thisKey)
  const summary = describeQuery(query)

  const addRecentSearch = usePrefsStore((s) => s.addRecentSearch)
  useEffect(() => {
    if (query.q) addRecentSearch(query.q)
  }, [query.q, addRecentSearch])

  useEffect(() => {
    document.title = `${query.q ? quoted(query.q) : 'Search results'} · BBB Online Archive`
  }, [query.q])

  const modifyParams = queryToParams({ ...query, page: undefined, pageSize: undefined })

  return (
    <div className="pb-4 pt-2 md:pt-4">
      <section aria-label="Your search" className="mb-6 overflow-hidden rounded-[22px] bg-gradient-to-r from-sand-300/80 via-sand to-sand-50">
        <div className="flex flex-col lg:flex-row">
          <div className="flex shrink-0 flex-row items-center justify-between gap-4 lg:w-[300px] lg:flex-col lg:items-start lg:justify-between">
            <h1 className="rounded-br-[22px] bg-sand px-6 py-4 text-2xl font-light text-navy lg:text-3xl">Keyword Search</h1>
            <p className="px-6 text-xl text-navy lg:pb-4" aria-live="polite">
              <strong className="font-semibold tabular-nums">{result.data ? result.data.total.toLocaleString() : '…'}</strong> Results
            </p>
          </div>
          <div className="flex flex-1 flex-col gap-4 px-6 pb-5 pt-3 lg:py-5">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[13px] font-semibold text-ink">Your Search:</span>
              <span className="break-words text-xl font-light text-ink">{query.q ? quoted(query.q) : summary}</span>
            </p>
            {query.q && hasFilters(query) && <p className="-mt-3 text-xs text-muted">{describeQuery({ ...query, q: undefined })}</p>}
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-wrap gap-2">
                <button
                  className="btn-bookmark"
                  disabled={!result.data}
                  onClick={() =>
                    saved
                      ? navigate('/bookmarks?tab=searches')
                      : open({ kind: 'save-search', query: thisKey, summary: query.q ? `${quoted(query.q)}${hasFilters(query) ? ` · ${describeQuery({ ...query, q: undefined })}` : ''}` : summary, resultCount: result.data?.total ?? 0 })
                  }
                >
                  {saved ? <BookmarkCheck className="size-4" /> : <BookmarkPlus className="size-4" />}
                  {saved ? 'Saved' : 'Save Search'}
                </button>
                <Link to={`/search?${modifyParams}`} className="btn-dark">Modify Search</Link>
                <Link to="/search" className="btn-outline"><Search className="size-3.5" /> New Search</Link>
              </div>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                <ExpandedToggle />
                <PageSizeSelect query={query} setQuery={setQuery} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-6 border-t border-sand pt-6 lg:flex-row lg:gap-8">
        <FiltersPanel
          query={query}
          facets={result.data?.facets}
          total={result.data?.total}
          options={options.data ?? EMPTY_OPTIONS}
          sorts={['relevance', 'newest', 'oldest', 'popular', 'title']}
          order={['advertiser', 'challenger', 'product', 'issue', 'date', 'industry', 'caseType', 'program']}
          openSections={['advertiser', 'date', 'program']}
          onChange={setQuery}
        />
        <ResultsList
          result={result.data}
          loading={result.loading}
          error={result.error}
          onRetry={result.reload}
          query={query}
          setQuery={setQuery}
          showDocuments
          navLabel="Results"
          empty={
            <EmptyState title="No cases match your search">
              <p className="mb-3">Try fewer or broader keywords, check spelling, or remove a filter.</p>
              <div className="flex flex-wrap justify-center gap-3">
                {hasFilters(query) && <button className="link" onClick={() => setQuery(clearFilters(query))}>Clear filters</button>}
                <Link className="link" to={`/search?${modifyParams}`}>Modify search</Link>
                <button className="link" onClick={() => open({ kind: 'search-tips' })}>Search tips</button>
              </div>
            </EmptyState>
          }
        />
      </div>
    </div>
  )
}
