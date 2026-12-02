// "Get Case Libraries" flow (Case Library page) - request/response mapping.
// Contract: docs/backend-contract/get-case-library.schema.json
import { runFlow, ServiceError } from './decisionsApi'
import type { CaseDocumentKind, CaseQuery, CaseSearchResult, CaseSummary, FacetCount, ProgramCode } from './types'

const FLOW_PATH = 'onlinearchive/oaapiflows/caselibrary/shared/getcaselibraries'
const PROGRAM_CODES: ProgramCode[] = ['NAD', 'CARU', 'DSSRC', 'DAAP', 'NARB']
const DOCUMENT_KINDS: CaseDocumentKind[] = ['Case Report', 'Press Release', 'Abstract']
const LIBRARY_SORTS = ['newest', 'oldest', 'popular', 'title'] as const

// ---- wire types (PascalCase, as Decisions sends them; anything may be null) ----

interface ApiFacetCount { Value?: string | null; Label?: string | null; Count?: number | null }
interface ApiCase {
  CaseId?: string | null
  CaseNumber?: string | null
  Program?: string | null
  CaseDate?: string | null
  CaseTitle?: string | null
  Advertiser?: string | null
  Challenger?: string | null
  Product?: string | null
  ProductType?: string | null
  Industry?: string | null
  CaseType?: string | null
  Issues?: string[] | null
  Disposition?: string | null
  Documents?: string[] | null
  KeyTakeaways?: string[] | null
}
interface ApiCaseLibraryResponse {
  Cases?: ApiCase[] | null
  Total?: number | null
  Page?: number | null
  PageSize?: number | null
  PageCount?: number | null
  AllCaseIds?: string[] | null
  Facets?: { Programs?: ApiFacetCount[] | null; CaseTypes?: ApiFacetCount[] | null; Issues?: ApiFacetCount[] | null; Industries?: ApiFacetCount[] | null } | null
}

// ---- request ----

/** Date-only value the flow expects ("2026-10-14"); undefined = no limit. */
const dateOnly = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : undefined)

export function toLibraryRequest(q: CaseQuery) {
  const sort = LIBRARY_SORTS.find((s) => s === q.sort) ?? 'newest'
  return {
    Programs: q.programs ?? [],
    CaseTypes: q.caseTypes ?? [],
    Advertisers: q.advertiser ?? [],
    Challengers: q.challenger ?? [],
    Product: q.product?.trim() ?? '',
    Issues: q.issues ?? [],
    Industries: q.industries ?? [],
    ...(dateOnly(q.from) ? { DateFrom: dateOnly(q.from) } : {}),
    ...(dateOnly(q.to) ? { DateTo: dateOnly(q.to) } : {}),
    Sort: sort,
    Page: Math.max(1, q.page ?? 1),
    PageSize: q.pageSize ?? 10,
  }
}

// ---- response ----

const list = <T,>(v: T[] | null | undefined): T[] => (Array.isArray(v) ? v : [])
const text = (v: string | null | undefined) => (typeof v === 'string' ? v : '')
const int = (v: number | null | undefined, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : fallback)

function toSummary(c: ApiCase): CaseSummary | null {
  const id = text(c.CaseId) || text(c.CaseNumber)
  if (!id) return null
  const program = text(c.Program).toUpperCase()
  return {
    id,
    caseNumber: text(c.CaseNumber) || id,
    program: (PROGRAM_CODES.includes(program as ProgramCode) ? program : 'NAD') as ProgramCode,
    // Use the date part as sent - never parse in local time (it can shift the day).
    date: text(c.CaseDate).slice(0, 10),
    title: text(c.CaseTitle) || `Case #${id}`,
    advertiser: text(c.Advertiser),
    challenger: text(c.Challenger),
    product: text(c.Product),
    productType: text(c.ProductType),
    industry: text(c.Industry),
    caseType: text(c.CaseType),
    issues: list(c.Issues).filter(Boolean),
    disposition: text(c.Disposition),
    documents: list(c.Documents).filter((d): d is CaseDocumentKind => DOCUMENT_KINDS.includes(d as CaseDocumentKind)),
    keyTakeaways: list(c.KeyTakeaways).filter(Boolean),
    relatedIds: [],
    pdfUrl: '',
  }
}

const toFacets = (v: ApiFacetCount[] | null | undefined): FacetCount[] =>
  list(v)
    .filter((f) => text(f.Value))
    .map((f) => ({ value: text(f.Value), label: text(f.Label) || text(f.Value), count: int(f.Count, 0) }))

/**
 * Finds the response in what the flow returned. Accepts both shapes seen so far:
 *   { Done: { CaseLibraryResponse: {...} } }
 *   { Done: { CaseLibraryAPIResponse: { Done: { Response: {...} } | null, Error: { Message } | null } } }
 */
function unwrap(result: Record<string, unknown>): ApiCaseLibraryResponse {
  const done = (result.Done ?? result) as Record<string, unknown>
  const direct = done.CaseLibraryResponse as ApiCaseLibraryResponse | undefined
  if (direct && typeof direct === 'object') return direct

  const wrapped = done.CaseLibraryAPIResponse as { Done?: { Response?: ApiCaseLibraryResponse } | null; Error?: { Message?: string } | null } | undefined
  if (wrapped?.Error?.Message) throw new ServiceError(wrapped.Error.Message)
  if (wrapped?.Done?.Response) return wrapped.Done.Response

  console.error('Get Case Libraries: unexpected response', result)
  throw new ServiceError('The case library service returned no data. Please try again later.')
}

export function fromLibraryResponse(r: ApiCaseLibraryResponse, q: CaseQuery): CaseSearchResult {
  const cases = list(r.Cases).map(toSummary).filter((c): c is CaseSummary => !!c)
  const pageSize = int(r.PageSize, q.pageSize ?? 10)
  const total = int(r.Total, cases.length)
  const pageCount = Math.max(1, int(r.PageCount, Math.ceil(total / Math.max(1, pageSize))))
  const allIds = list(r.AllCaseIds).filter(Boolean)
  return {
    hits: cases.map((c) => ({ case: c })),
    total,
    page: Math.min(Math.max(1, int(r.Page, q.page ?? 1)), pageCount),
    pageSize,
    pageCount,
    allIds: allIds.length ? allIds : cases.map((c) => c.id),
    terms: [],
    facets: {
      programs: toFacets(r.Facets?.Programs),
      caseTypes: toFacets(r.Facets?.CaseTypes),
      issues: toFacets(r.Facets?.Issues),
      industries: toFacets(r.Facets?.Industries),
    },
  }
}

/** Case Library listing from the "Get Case Libraries" flow. */
export async function getCaseLibrary(q: CaseQuery): Promise<CaseSearchResult> {
  const result = await runFlow(FLOW_PATH, {
    CaseLibraryAPIRequestData: { outputtype: 'JSON', Request: toLibraryRequest(q) },
  })
  return fromLibraryResponse(unwrap(result), q)
}
