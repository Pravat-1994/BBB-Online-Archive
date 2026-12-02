// Bookmarks (folders of cases / monthly reports) and saved searches.
//
// TODO(Decisions): these are kept in browser storage for the demo only. Replace
// each action body with a call to the matching Decisions flow:
//   - Get Bookmark Folders / Create Folder / Rename / Delete
//   - Add/Remove Case or Report in Folder
//   - Save Search / Delete Saved Search / List Saved Searches
// Bookmarks are per-user and must stay isolated per organisation (BRD §6).
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { safeJSONStorage } from './safeStorage'
import type { BookmarkFolder, SavedSearch } from '../services/types'
import { SAMPLE_CASES } from '../services/sampleData'

interface BookmarkState {
  folders: BookmarkFolder[]
  savedSearches: SavedSearch[]
  createFolder: (name: string) => BookmarkFolder
  renameFolder: (id: string, name: string) => void
  deleteFolder: (id: string) => void
  setCaseInFolder: (folderId: string, caseId: string, on: boolean) => void
  setReportInFolder: (folderId: string, reportId: string, on: boolean) => void
  removeCaseEverywhere: (caseId: string) => void
  saveSearch: (s: Omit<SavedSearch, 'id' | 'createdOn'>) => SavedSearch
  deleteSearch: (id: string) => void
}

const uid = () => Math.random().toString(36).slice(2, 10)

export const DEFAULT_FOLDER_ID = 'default'

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set) => ({
      folders: [
        { id: DEFAULT_FOLDER_ID, name: 'Default', caseIds: ['7239', SAMPLE_CASES[2].id], reportIds: ['2026-10'] },
        { id: 'project-1', name: 'Project 1 Folder', caseIds: [SAMPLE_CASES[5].id], reportIds: [] },
      ],
      savedSearches: [
        { id: 'ss-1', name: 'Supplement health claims', query: 'q=supplement+AND+health&sort=relevance', summary: '"supplement" AND "health"', createdOn: '2026-10-14', resultCount: 0 },
        { id: 'ss-2', name: 'Cheese without mozzarella', query: 'q=%22cheese%22+w%2Fo+%22mozzarella%22', summary: '"cheese" w/o "mozzarella"', createdOn: '2026-09-02', resultCount: 0 },
      ],
      createFolder: (name) => {
        const folder: BookmarkFolder = { id: uid(), name: name.trim(), caseIds: [], reportIds: [] }
        set((s) => ({ folders: [...s.folders, folder] }))
        return folder
      },
      renameFolder: (id, name) => set((s) => ({ folders: s.folders.map((f) => (f.id === id ? { ...f, name } : f)) })),
      deleteFolder: (id) => set((s) => ({ folders: s.folders.filter((f) => f.id !== id || f.id === DEFAULT_FOLDER_ID) })),
      setCaseInFolder: (folderId, caseId, on) =>
        set((s) => ({
          folders: s.folders.map((f) =>
            f.id !== folderId ? f : { ...f, caseIds: on ? [...new Set([...f.caseIds, caseId])] : f.caseIds.filter((c) => c !== caseId) },
          ),
        })),
      setReportInFolder: (folderId, reportId, on) =>
        set((s) => ({
          folders: s.folders.map((f) =>
            f.id !== folderId ? f : { ...f, reportIds: on ? [...new Set([...f.reportIds, reportId])] : f.reportIds.filter((c) => c !== reportId) },
          ),
        })),
      removeCaseEverywhere: (caseId) => set((s) => ({ folders: s.folders.map((f) => ({ ...f, caseIds: f.caseIds.filter((c) => c !== caseId) })) })),
      saveSearch: (input) => {
        const saved: SavedSearch = { ...input, id: uid(), createdOn: new Date().toISOString().slice(0, 10) }
        set((s) => ({ savedSearches: [saved, ...s.savedSearches] }))
        return saved
      },
      deleteSearch: (id) => set((s) => ({ savedSearches: s.savedSearches.filter((x) => x.id !== id) })),
    }),
    { name: 'oa-bookmarks', storage: safeJSONStorage },
  ),
)

export function isCaseBookmarked(folders: BookmarkFolder[], caseId: string) {
  return folders.some((f) => f.caseIds.includes(caseId))
}
export function isReportBookmarked(folders: BookmarkFolder[], reportId: string) {
  return folders.some((f) => f.reportIds.includes(reportId))
}
