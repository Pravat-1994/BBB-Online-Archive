// Search state lives in the URL (hash route query string) so every result list
// can be bookmarked, shared and restored with the browser Back button.
import type { CaseQuery, ProgramCode, SortOption } from '../services/types'

const MULTI: Record<string, keyof CaseQuery> = {
  adv: 'advertiser',
  chal: 'challenger',
  issue: 'issues',
  ind: 'industries',
  type: 'caseTypes',
  prog: 'programs',
}

const SORTS: SortOption[] = ['newest', 'oldest', 'relevance', 'popular', 'title']
export const PAGE_SIZES = [10, 25, 50]

export function paramsToQuery(p: URLSearchParams): CaseQuery {
  const q: CaseQuery = {}
  const text = p.get('q')
  if (text) q.q = text
  for (const [key, field] of Object.entries(MULTI)) {
    const v = p.getAll(key).filter(Boolean)
    if (v.length) (q as Record<string, unknown>)[field] = field === 'programs' ? (v as ProgramCode[]) : v
  }
  if (p.get('op') === 'or') q.partyOperator = 'or'
  if (p.get('product')) q.product = p.get('product')!
  if (p.get('from')) q.from = p.get('from')!
  if (p.get('to')) q.to = p.get('to')!
  const sort = p.get('sort') as SortOption | null
  if (sort && SORTS.includes(sort)) q.sort = sort
  const page = Number(p.get('page'))
  if (page > 1) q.page = page
  const size = Number(p.get('size'))
  if (PAGE_SIZES.includes(size)) q.pageSize = size
  return q
}

export function queryToParams(q: CaseQuery): URLSearchParams {
  const p = new URLSearchParams()
  if (q.q) p.set('q', q.q)
  for (const [key, field] of Object.entries(MULTI)) {
    for (const v of (q[field] as string[] | undefined) ?? []) if (v) p.append(key, v)
  }
  if (q.partyOperator === 'or') p.set('op', 'or')
  if (q.product) p.set('product', q.product)
  if (q.from) p.set('from', q.from)
  if (q.to) p.set('to', q.to)
  if (q.sort) p.set('sort', q.sort)
  if (q.page && q.page > 1) p.set('page', String(q.page))
  if (q.pageSize) p.set('size', String(q.pageSize))
  return p
}

/** True when any filter (not the keyword, sort or paging) is set. */
export function hasFilters(q: CaseQuery) {
  return !!(q.advertiser?.length || q.challenger?.length || q.product || q.issues?.length || q.industries?.length || q.caseTypes?.length || q.programs?.length || q.from || q.to)
}

export function clearFilters(q: CaseQuery): CaseQuery {
  return { q: q.q, sort: q.sort, pageSize: q.pageSize }
}

/** Human summary of a search for the results header and saved searches. */
export function describeQuery(q: CaseQuery): string {
  const parts: string[] = []
  if (q.q) parts.push(q.q)
  if (q.advertiser?.length) parts.push(`Advertiser: ${q.advertiser.join(', ')}`)
  if (q.challenger?.length) parts.push(`${q.advertiser?.length ? (q.partyOperator === 'or' ? 'or ' : 'and ') : ''}Challenger: ${q.challenger.join(', ')}`)
  if (q.product) parts.push(`Product: ${q.product}`)
  if (q.programs?.length) parts.push(`Program: ${q.programs.join(', ')}`)
  if (q.caseTypes?.length) parts.push(`Case type: ${q.caseTypes.join(', ')}`)
  if (q.issues?.length) parts.push(`Issue: ${q.issues.join(', ')}`)
  if (q.industries?.length) parts.push(`Industry: ${q.industries.join(', ')}`)
  if (q.from || q.to) parts.push(`${q.from ? formatShortDate(q.from) : 'Any date'} – ${q.to ? formatShortDate(q.to) : 'Today'}`)
  return parts.join(' · ') || 'All cases'
}

export function formatShortDate(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  return `${m}/${d}/${y}`
}
