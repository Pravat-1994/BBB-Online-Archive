// Case search + case detail service.
//
// The UI only talks to these functions. Today they run against SAMPLE data in
// the browser; each one has a TODO(Decisions) marking where a Decisions flow
// (exposed as a REST API in the project) should be called instead. Keep the
// signatures and return types the same and the pages will not need to change.
import { MOCK_MODE, useDemoStore } from '../stores/demoStore'
import { ServiceError } from './decisionsApi'
import { getCaseLibrary } from './caseLibraryApi'
import { compileQuery, countMatches, excerpt, extractTerms } from './keywordSearch'
import {
  CASE_TYPES,
  INDUSTRIES,
  ISSUES,
  PROGRAMS,
  SAMPLE_CASES,
  SAMPLE_POPULARITY,
  ADVERTISERS,
  CHALLENGERS,
} from './sampleData'
import type {
  CaseQuery,
  CaseSearchResult,
  CaseSummary,
  FacetCount,
  OACase,
  ProgramCode,
  SearchHit,
} from './types'

export { ServiceError }

/** Simulated network latency + the Demo controls "data state" switch. */
async function simulate<T>(fn: () => T): Promise<T> {
  const { dataState } = useDemoStore.getState()
  await new Promise((r) => setTimeout(r, dataState === 'slow' ? 2200 : 180))
  if (dataState === 'error') throw new ServiceError('The archive service is not responding. Please try again in a moment.')
  return fn()
}

function toSummary(c: OACase): CaseSummary {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { sections, footnotes, pressRelease, abstract, ...rest } = c
  return rest
}

function caseText(c: OACase) {
  const body = c.sections
    .flatMap((s) => [s, ...(s.subsections ?? [])])
    .flatMap((s) => [s.title, ...s.blocks.map((b) => (b.type === 'p' ? b.text : b.items.join(' ')))])
    .join(' ')
    .replace(/\[\^\d+\]/g, '')
  return {
    head: `${c.title} ${c.product}`,
    parties: `${c.advertiser} ${c.challenger}`,
    meta: `${c.issues.join(' ')} ${c.disposition} ${c.industry} ${c.productType} ${c.caseType} ${c.program} ${c.caseNumber}`,
    body: `${body} ${c.keyTakeaways.join(' ')} ${c.pressRelease.join(' ')} ${c.abstract.join(' ')}`,
  }
}

const TEXT_CACHE = new Map<string, ReturnType<typeof caseText>>()
function textOf(c: OACase) {
  let t = TEXT_CACHE.get(c.id)
  if (!t) TEXT_CACHE.set(c.id, (t = caseText(c)))
  return t
}

type Filter = (c: OACase) => boolean

function buildFilters(q: CaseQuery, skip?: 'programs' | 'caseTypes' | 'issues' | 'industries'): Filter[] {
  const f: Filter[] = []
  const inList = (list: string[] | undefined, v: string) => list!.some((x) => x.toLowerCase() === v.toLowerCase())
  const adv = q.advertiser?.filter(Boolean) ?? []
  const chal = q.challenger?.filter(Boolean) ?? []
  const advMatch = (c: OACase) => adv.some((a) => c.advertiser.toLowerCase().includes(a.toLowerCase()))
  const chalMatch = (c: OACase) => chal.some((a) => c.challenger.toLowerCase().includes(a.toLowerCase()))
  if (adv.length && chal.length) {
    f.push(q.partyOperator === 'or' ? (c) => advMatch(c) || chalMatch(c) : (c) => advMatch(c) && chalMatch(c))
  } else if (adv.length) f.push(advMatch)
  else if (chal.length) f.push(chalMatch)
  if (q.product) f.push((c) => `${c.product} ${c.title}`.toLowerCase().includes(q.product!.toLowerCase()))
  if (skip !== 'issues' && q.issues?.length) f.push((c) => c.issues.some((i) => inList(q.issues, i)))
  if (skip !== 'industries' && q.industries?.length) f.push((c) => inList(q.industries, c.industry))
  if (skip !== 'caseTypes' && q.caseTypes?.length) f.push((c) => inList(q.caseTypes, c.caseType))
  if (skip !== 'programs' && q.programs?.length) f.push((c) => q.programs!.includes(c.program))
  if (q.from) f.push((c) => c.date >= q.from!)
  if (q.to) f.push((c) => c.date <= q.to!)
  return f
}

function facet(values: string[], labels: Record<string, string> | null, pool: OACase[], get: (c: OACase) => string[]): FacetCount[] {
  const counts = new Map<string, number>()
  for (const c of pool) for (const v of get(c)) counts.set(v, (counts.get(v) ?? 0) + 1)
  return values.map((v) => ({ value: v, label: labels?.[v] ?? v, count: counts.get(v) ?? 0 }))
}

function runSearch(q: CaseQuery, pool: OACase[]): CaseSearchResult {
  const compiled = q.q?.trim() ? compileQuery(q.q) : null
  const terms = compiled?.terms ?? []
  const textMatch = (c: OACase) => {
    if (!compiled) return true
    const t = textOf(c)
    return compiled.matches(`${t.head}. ${t.parties}. ${t.meta}. ${t.body}`)
  }
  const matchesAll = (c: OACase, filters: Filter[]) => textMatch(c) && filters.every((fn) => fn(c))

  const filters = buildFilters(q)
  const matched = pool.filter((c) => matchesAll(c, filters))

  // Relevance: weighted term frequency, scaled so the best hit is 100.
  const raw = new Map<string, number>()
  if (terms.length) {
    for (const c of matched) {
      const t = textOf(c)
      raw.set(c.id, countMatches(t.head, terms) * 6 + countMatches(t.parties, terms) * 3 + countMatches(t.meta, terms) * 2 + countMatches(t.body, terms) + 0.5)
    }
  }
  const max = Math.max(1, ...raw.values())
  const sort = q.sort ?? (terms.length ? 'relevance' : 'newest')
  const sorted = [...matched].sort((a, b) => {
    switch (sort) {
      case 'oldest': return a.date.localeCompare(b.date)
      case 'title': return a.title.localeCompare(b.title)
      case 'popular': return (SAMPLE_POPULARITY[b.id] ?? 0) - (SAMPLE_POPULARITY[a.id] ?? 0) || b.date.localeCompare(a.date)
      case 'relevance':
        if (terms.length) return (raw.get(b.id) ?? 0) - (raw.get(a.id) ?? 0) || b.date.localeCompare(a.date)
        return b.date.localeCompare(a.date)
      default: return b.date.localeCompare(a.date)
    }
  })

  const pageSize = q.pageSize ?? 10
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const page = Math.min(Math.max(1, q.page ?? 1), pageCount)
  const slice = sorted.slice((page - 1) * pageSize, page * pageSize)
  const hits: SearchHit[] = slice.map((c) => ({
    case: toSummary(c),
    relevance: terms.length ? Math.max(1, Math.round(((raw.get(c.id) ?? 0) / max) * 100)) : undefined,
    highlight: terms.length ? excerpt(textOf(c).body, terms) : undefined,
  }))

  const facetPool = (skip: 'programs' | 'caseTypes' | 'issues' | 'industries') => {
    const fs = buildFilters(q, skip)
    return pool.filter((c) => matchesAll(c, fs))
  }
  const programLabels = Object.fromEntries(PROGRAMS.map((p) => [p.code, p.name]))

  return {
    hits,
    total: sorted.length,
    page,
    pageSize,
    pageCount,
    allIds: sorted.map((c) => c.id),
    terms,
    facets: {
      programs: facet(PROGRAMS.map((p) => p.code), programLabels, facetPool('programs'), (c) => [c.program]),
      caseTypes: facet(CASE_TYPES, null, facetPool('caseTypes'), (c) => [c.caseType]),
      issues: facet(ISSUES, null, facetPool('issues'), (c) => c.issues),
      industries: facet(INDUSTRIES, null, facetPool('industries'), (c) => [c.industry]),
    },
  }
}

/** Case Library listing and Keyword Search results. */
export async function searchCases(q: CaseQuery): Promise<CaseSearchResult> {
  // Filters only (Case Library, or Keyword Search without keywords): the "Get Case Libraries" flow.
  if (!MOCK_MODE && !extractTerms(q.q ?? '').length) return getCaseLibrary(q)
  // TODO(Decisions): keyword search needs its own "Search Cases" flow (relevance, highlights).
  // Until then keyword searches run on the sample data, as do all searches in `npm run mock`.
  // Facet counts must exclude each facet's own filter (as computed below).
  return simulate(() => {
    const { dataState } = useDemoStore.getState()
    return runSearch(q, dataState === 'empty' ? [] : SAMPLE_CASES)
  })
}

/** Full case for the Case Detail page. */
export async function getCase(id: string): Promise<OACase | null> {
  // TODO(Decisions): CaseRecordGetById(entityId) from src/api/apiclient.ts, then
  // map the CaseRecord (CaseTitle, Program, CaseDate, CaseContentText, PdfUri, Tags...)
  // into OACase with `fromCaseRecord` in ./caseRecordMapper.ts.
  return simulate(() => SAMPLE_CASES.find((c) => c.id === id) ?? null)
}

/** Related Cases tab: the same filters/sort as search, applied to related cases. */
export async function searchRelatedCases(id: string, q: CaseQuery): Promise<CaseSearchResult> {
  // TODO(Decisions): call the "Get Related Cases" flow (citation relationships, BRD §4).
  return simulate(() => {
    const c = SAMPLE_CASES.find((x) => x.id === id)
    const pool = c ? SAMPLE_CASES.filter((x) => c.relatedIds.includes(x.id)) : []
    return runSearch({ ...q, pageSize: q.pageSize ?? 25 }, pool)
  })
}

export async function getCasesByIds(ids: string[]): Promise<CaseSummary[]> {
  // TODO(Decisions): batch lookup flow (used by Bookmarks).
  return simulate(() =>
    ids.map((id) => SAMPLE_CASES.find((c) => c.id === id)).filter((c): c is OACase => !!c).map(toSummary),
  )
}

export interface FilterOptions {
  programs: { code: ProgramCode; name: string }[]
  caseTypes: string[]
  issues: string[]
  industries: string[]
  advertisers: string[]
  challengers: string[]
}

export async function getFilterOptions(): Promise<FilterOptions> {
  // TODO(Decisions): "Get Case Library Filter Options" flow. Until it exists, real builds offer the
  // fixed program list only; case type / issue / industry values come from the search facets, and
  // advertiser / challenger accept typed names (no suggestions).
  if (!MOCK_MODE) return { programs: PROGRAMS, caseTypes: [], issues: [], industries: [], advertisers: [], challengers: [] }
  return {
    programs: PROGRAMS,
    caseTypes: CASE_TYPES,
    issues: ISSUES,
    industries: INDUSTRIES,
    advertisers: ADVERTISERS,
    challengers: CHALLENGERS.filter((c) => !c.endsWith('Monitoring')),
  }
}

export function programName(code: string) {
  return PROGRAMS.find((p) => p.code === code)?.name ?? code
}

/** Citation text in the archive's house style. */
export function citationFor(c: Pick<CaseSummary, 'advertiser' | 'product' | 'caseNumber' | 'program' | 'date'>) {
  const d = new Date(c.date + 'T12:00:00Z')
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
  return `${c.advertiser} (${c.product}), Report #${c.caseNumber}, ${c.program} Case Reports (${date}).`
}

/** Shareable deep link (hash route, so it works inside Decisions). */
export function shareUrlFor(path: string) {
  const { origin, pathname } = window.location
  return `${origin}${pathname}#${path}`
}

export { extractTerms }
