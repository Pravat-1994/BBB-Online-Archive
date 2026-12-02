import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { FileText, FolderPlus, Pencil, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import CaseCard from '../components/cases/CaseCard'
import { ExpandedToggle } from '../components/cases/ResultsView'
import { EmptyState, ErrorState, Spinner } from '../components/ui/primitives'
import { Modal } from '../components/ui/Modal'
import { useAsync } from '../lib/useAsync'
import { getCasesByIds } from '../services/caseService'
import { getReport } from '../services/reportService'
import { DEFAULT_FOLDER_ID, useBookmarkStore } from '../stores/bookmarkStore'
import { usePrefsStore, useResultsNav } from '../stores/uiStore'

function CasesTab() {
  const { folders, createFolder, renameFolder, deleteFolder, setReportInFolder } = useBookmarkStore()
  const [folderId, setFolderId] = useState<string>('all')
  const [newName, setNewName] = useState('')
  const expanded = usePrefsStore((s) => s.expanded)
  const setResults = useResultsNav((s) => s.setResults)
  const folder = folders.find((f) => f.id === folderId)
  const caseIds = folder ? folder.caseIds : [...new Set(folders.flatMap((f) => f.caseIds))]
  const reportIds = folder ? folder.reportIds : [...new Set(folders.flatMap((f) => f.reportIds))]
  const cases = useAsync(() => getCasesByIds(caseIds), [caseIds.join(',')])

  const [dialog, setDialog] = useState<'rename' | 'delete' | null>(null)
  const [renameTo, setRenameTo] = useState('')

  const submitRename = (e: FormEvent) => {
    e.preventDefault()
    const n = renameTo.trim()
    if (!folder || !n) return
    if (folders.some((f) => f.id !== folder.id && f.name.toLowerCase() === n.toLowerCase())) return toast.error(`A folder named "${n}" already exists.`)
    renameFolder(folder.id, n)
    setDialog(null)
    toast.success('Folder renamed')
  }

  const add = (e: FormEvent) => {
    e.preventDefault()
    const n = newName.trim()
    if (!n) return
    if (folders.some((f) => f.name.toLowerCase() === n.toLowerCase())) return toast.error(`A folder named "${n}" already exists.`)
    setFolderId(createFolder(n).id)
    setNewName('')
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
      {dialog === 'rename' && folder && (
        <Modal title="Rename Folder" onClose={() => setDialog(null)} size="sm">
          <form onSubmit={submitRename}>
            <label htmlFor="bm-rename" className="mb-2 block text-sm font-medium text-ink">Folder name</label>
            <input id="bm-rename" data-autofocus className="field" value={renameTo} maxLength={60} onChange={(e) => setRenameTo(e.target.value)} />
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-outline" onClick={() => setDialog(null)}>Cancel</button>
              <button type="submit" className="btn-bookmark" disabled={!renameTo.trim()}>Save</button>
            </div>
          </form>
        </Modal>
      )}
      {dialog === 'delete' && folder && (
        <Modal title="Delete Folder?" onClose={() => setDialog(null)} size="sm">
          <p className="text-sm leading-relaxed text-ink">
            “{folder.name}” and its {folder.caseIds.length + folder.reportIds.length} bookmark(s) will be removed. Items saved in other folders are kept.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn-outline" onClick={() => setDialog(null)}>Cancel</button>
            <button
              type="button"
              className="btn bg-danger text-white hover:bg-danger/90"
              onClick={() => {
                deleteFolder(folder.id)
                setFolderId('all')
                setDialog(null)
                toast.success(`Deleted “${folder.name}”`)
              }}
            >
              <Trash2 className="size-3.5" /> Delete folder
            </button>
          </div>
        </Modal>
      )}
      <aside aria-label="Folders" className="lg:w-[300px] lg:shrink-0 lg:border-r lg:border-sand lg:pr-6">
        <h2 className="mb-3 text-2xl font-light text-navy">Folders</h2>
        <ul className="space-y-1">
          {[{ id: 'all', name: 'All Bookmarks', count: caseIdsCount(folders) }, ...folders.map((f) => ({ id: f.id, name: f.name, count: f.caseIds.length + f.reportIds.length }))].map((f) => (
            <li key={f.id}>
              <button onClick={() => setFolderId(f.id)} aria-current={folderId === f.id ? 'true' : undefined} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${folderId === f.id ? 'bg-sand font-semibold text-navy' : 'text-ink hover:bg-sand-50'}`}>
                {f.name}
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] tabular-nums">{f.count}</span>
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={add} className="mt-4 flex items-center rounded-md border border-sand-300 focus-within:border-cite">
          <label htmlFor="bm-new" className="sr-only">New folder name</label>
          <input id="bm-new" value={newName} maxLength={60} onChange={(e) => setNewName(e.target.value)} placeholder="New Folder Name" className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none" />
          <button type="submit" aria-label="Create folder" disabled={!newName.trim()} className="px-3 text-ink disabled:text-sand-300"><FolderPlus className="size-5" /></button>
        </form>
      </aside>

      <section className="min-w-0 flex-1">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-navy">{folder?.name ?? 'All Bookmarks'}</h2>
          <div className="flex items-center gap-3">
            {folder && folder.id !== DEFAULT_FOLDER_ID && (
              <>
                <button className="btn-outline" onClick={() => { setRenameTo(folder.name); setDialog('rename') }}><Pencil className="size-3.5" /> Rename</button>
                <button className="btn-outline text-danger" onClick={() => setDialog('delete')}><Trash2 className="size-3.5" /> Delete</button>
              </>
            )}
            <ExpandedToggle />
          </div>
        </div>

        {reportIds.length > 0 && (
          <ul className="mb-6 space-y-2">
            {reportIds.map((id) => {
              const r = getReport(id)
              if (!r) return null
              return (
                <li key={id} className="flex items-center justify-between gap-3 rounded-xl border border-sand-300 px-4 py-3">
                  <Link to={`/monthly-reports?year=${r.year}`} className="flex items-center gap-2 font-semibold text-navy hover:underline"><FileText className="size-4 text-cite" /> {r.title}</Link>
                  {folder && <button className="text-xs text-muted hover:text-danger" onClick={() => setReportInFolder(folder.id, id, false)}>Remove</button>}
                </li>
              )
            })}
          </ul>
        )}

        {cases.error ? (
          <ErrorState message={cases.error.message} onRetry={cases.reload} />
        ) : !cases.data ? (
          <Spinner />
        ) : cases.data.length === 0 && reportIds.length === 0 ? (
          <EmptyState title="No bookmarks here yet">Use the <strong>Bookmark</strong> button on any case or monthly report to save it to a folder.</EmptyState>
        ) : (
          <div className="space-y-4">
            {cases.data.map((c) => (
              <CaseCard key={c.id} hit={{ case: c }} expanded={expanded} onOpen={() => setResults(cases.data!.map((x) => x.id), `/bookmarks`, 'Bookmarks')} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function caseIdsCount(folders: { caseIds: string[]; reportIds: string[] }[]) {
  return new Set(folders.flatMap((f) => [...f.caseIds, ...f.reportIds.map((r) => `r:${r}`)])).size
}

function SearchesTab() {
  const { savedSearches, deleteSearch } = useBookmarkStore()
  const [filter, setFilter] = useState('')
  const navigate = useNavigate()
  const list = savedSearches.filter((s) => `${s.name} ${s.summary}`.toLowerCase().includes(filter.toLowerCase()))
  return (
    <div className="mx-auto max-w-4xl">
      <div className="relative mb-5">
        <label htmlFor="ss-filter" className="sr-only">Filter saved searches</label>
        <input id="ss-filter" className="field pl-9" placeholder="Filter saved searches" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
      </div>
      {list.length === 0 ? (
        <EmptyState title={savedSearches.length ? 'No saved searches match' : 'No saved searches yet'}>
          {!savedSearches.length && <>Run a <Link className="link" to="/search">Keyword Search</Link> and choose <strong>Save Search</strong>.</>}
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {list.map((s) => (
            <li key={s.id} className="flex flex-col gap-3 rounded-xl border border-sand-300 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <button onClick={() => navigate(`/search/results?${s.query}`)} className="text-left text-lg font-semibold text-navy hover:underline">{s.name}</button>
                <p className="truncate text-[13px] text-muted">{s.summary} · Saved {new Date(s.createdOn + 'T12:00:00').toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-dark" onClick={() => navigate(`/search/results?${s.query}`)}><Search className="size-3.5" /> Run</button>
                <button className="btn-outline" onClick={() => { deleteSearch(s.id); toast.success('Saved search deleted') }} aria-label={`Delete ${s.name}`}><Trash2 className="size-3.5" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Bookmarks: Cases and Saved Searches tabs. Mockup P3 pages 13-15. */
export default function Bookmarks() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'searches' ? 'searches' : 'cases'
  useEffect(() => {
    document.title = 'Bookmarks · BBB Online Archive'
  }, [])
  return (
    <div className="pb-4 pt-6 md:pt-10">
      <h1 className="page-title mb-8">Bookmarks</h1>
      <div role="tablist" aria-label="Bookmark type" className="mb-6 flex justify-center border-b-2 border-navy">
        {[{ id: 'cases', label: 'Cases & Reports' }, { id: 'searches', label: 'Saved Searches' }].map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setParams(t.id === 'cases' ? {} : { tab: t.id }, { replace: true })}
            className={`-mb-0.5 rounded-t-[22px] px-6 py-3 text-lg ${tab === t.id ? 'bg-navy font-semibold text-white' : 'font-light text-ink hover:text-navy'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'cases' ? <CasesTab /> : <SearchesTab />}
    </div>
  )
}
