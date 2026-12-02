// Domain types for the Online Archive front end.
// These are the shapes the UI works with. The service layer maps Decisions
// data (e.g. OnlineArchive.CaseRecord in src/api/types) into these types.

export type ProgramCode = 'NAD' | 'CARU' | 'DSSRC' | 'DAAP' | 'NARB'

export interface Program {
  code: ProgramCode
  name: string
}

export type CaseDocumentKind = 'Press Release' | 'Case Report' | 'Abstract'

export interface CaseSection {
  id: string
  title: string
  /** Paragraphs and bullet lists. Footnote markers are written as [^n]. */
  blocks: CaseBlock[]
  subsections?: CaseSection[]
}

export type CaseBlock =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }

export interface Footnote {
  n: number
  text: string
}

export interface OACase {
  id: string
  caseNumber: string
  program: ProgramCode
  date: string // ISO yyyy-mm-dd
  title: string
  advertiser: string
  challenger: string
  product: string
  productType: string
  industry: string
  caseType: string
  issues: string[]
  disposition: string
  documents: CaseDocumentKind[]
  keyTakeaways: string[]
  sections: CaseSection[]
  footnotes: Footnote[]
  pressRelease: string[]
  abstract: string[]
  relatedIds: string[]
  pdfUrl: string
}

export type CaseSummary = Omit<OACase, 'sections' | 'footnotes' | 'pressRelease' | 'abstract'>

export type SortOption = 'newest' | 'oldest' | 'relevance' | 'popular' | 'title'

export interface CaseQuery {
  q?: string
  advertiser?: string[]
  challenger?: string[]
  /** How advertiser and challenger filters combine (Keyword Search form). */
  partyOperator?: 'and' | 'or'
  product?: string
  issues?: string[]
  industries?: string[]
  caseTypes?: string[]
  programs?: ProgramCode[]
  from?: string
  to?: string
  sort?: SortOption
  page?: number
  pageSize?: number
}

export interface SearchHit {
  case: CaseSummary
  /** 0-100, only when a keyword query was given. */
  relevance?: number
  /** Excerpt with matched terms; wrap terms using `terms`. */
  highlight?: string
}

export interface FacetCount {
  value: string
  label: string
  count: number
}

export interface CaseSearchResult {
  hits: SearchHit[]
  total: number
  page: number
  pageSize: number
  pageCount: number
  /** Ordered ids of every matching case (for prev/next on case detail). */
  allIds: string[]
  terms: string[]
  facets: {
    programs: FacetCount[]
    caseTypes: FacetCount[]
    issues: FacetCount[]
    industries: FacetCount[]
  }
}

export interface MonthlyReport {
  id: string
  year: number
  month: number
  title: string
  pdfUrl: string
  publishedOn: string
}

export interface BookmarkFolder {
  id: string
  name: string
  caseIds: string[]
  reportIds: string[]
}

export interface SavedSearch {
  id: string
  name: string
  /** Serialised URL query string for /search/results */
  query: string
  summary: string
  createdOn: string
  resultCount: number
}
