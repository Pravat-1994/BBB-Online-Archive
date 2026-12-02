import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { safeJSONStorage } from './safeStorage'
import type { CaseSummary, MonthlyReport } from '../services/types'

// ---- Per-viewer display preferences (remembered between visits) ----
interface PrefsState {
  expanded: boolean
  pageSize: number
  /** Last few keyword queries (newest first) for the Keyword Search page. */
  recentSearches: string[]
  setExpanded: (v: boolean) => void
  setPageSize: (n: number) => void
  addRecentSearch: (q: string) => void
  clearRecentSearches: () => void
}

export const usePrefsStore = create<PrefsState>()(
  persist(
    (set) => ({
      expanded: false,
      pageSize: 10,
      recentSearches: [],
      setExpanded: (expanded) => set({ expanded }),
      setPageSize: (pageSize) => set({ pageSize }),
      addRecentSearch: (q) =>
        set((s) => ({ recentSearches: [q, ...s.recentSearches.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6) })),
      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    { name: 'oa-prefs', storage: safeJSONStorage },
  ),
)

// ---- Last result list, for "Back to Results" and prev/next on Case Detail ----
interface ResultsNavState {
  ids: string[]
  backTo: string | null
  label: string
  setResults: (ids: string[], backTo: string, label: string) => void
}

export const useResultsNav = create<ResultsNavState>()(
  persist(
    (set) => ({
      ids: [],
      backTo: null,
      label: 'Results',
      setResults: (ids, backTo, label) => set({ ids, backTo, label }),
    }),
    { name: 'oa-results-nav', storage: safeJSONStorage },
  ),
)

// ---- Global modal host ----
export type ModalRequest =
  | { kind: 'share'; title: string; url: string }
  | { kind: 'citation'; citation: string }
  | { kind: 'bookmark-case'; item: Pick<CaseSummary, 'id' | 'title'> }
  | { kind: 'bookmark-report'; item: Pick<MonthlyReport, 'id' | 'title'> }
  | { kind: 'save-search'; query: string; summary: string; resultCount: number }
  | { kind: 'search-tips' }
  | { kind: 'alert'; title: string; message: string }

interface ModalState {
  modal: ModalRequest | null
  open: (m: ModalRequest) => void
  close: () => void
}

export const useModal = create<ModalState>((set) => ({
  modal: null,
  open: (modal) => set({ modal }),
  close: () => set({ modal: null }),
}))
