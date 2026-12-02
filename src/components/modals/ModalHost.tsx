import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AlertTriangle, ChevronRight, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Modal } from '../ui/Modal'
import { Checkbox, CopyField } from '../ui/primitives'
import { useModal, type ModalRequest } from '../../stores/uiStore'
import { useBookmarkStore } from '../../stores/bookmarkStore'

function BookmarkModal({ req, onClose }: { req: Extract<ModalRequest, { kind: 'bookmark-case' | 'bookmark-report' }>; onClose: () => void }) {
  const { folders, createFolder, setCaseInFolder, setReportInFolder } = useBookmarkStore()
  const [name, setName] = useState('')
  const isCase = req.kind === 'bookmark-case'
  const has = (f: (typeof folders)[number]) => (isCase ? f.caseIds : f.reportIds).includes(req.item.id)
  const toggle = (folderId: string, on: boolean) => (isCase ? setCaseInFolder : setReportInFolder)(folderId, req.item.id, on)

  const add = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    if (folders.some((f) => f.name.toLowerCase() === n.toLowerCase())) {
      toast.error(`A folder named "${n}" already exists.`)
      return
    }
    const f = createFolder(n)
    toggle(f.id, true)
    setName('')
    toast.success(`Added to new folder "${n}"`)
  }

  return (
    <Modal title="Add to Bookmarks" onClose={onClose} size="sm">
      <p className="-mt-2 mb-4 line-clamp-2 text-sm text-muted">{req.item.title}</p>
      <div className="mb-5">
        {folders.map((f) => (
          <Checkbox key={f.id} label={f.name} count={f.caseIds.length + f.reportIds.length} checked={has(f)} onChange={(on) => toggle(f.id, on)} />
        ))}
      </div>
      <form onSubmit={add} className="border-t border-sand pt-4">
        <label htmlFor="new-folder" className="mb-2 block text-sm text-ink">Create New Folder</label>
        <div className="flex items-center rounded-md border border-sand-300 focus-within:border-cite">
          <input id="new-folder" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="New Folder Name" className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none" />
          <button type="submit" aria-label="Create folder" disabled={!name.trim()} className="px-3 text-ink disabled:text-sand-300"><Plus className="size-5" /></button>
        </div>
      </form>
      <div className="mt-6 flex justify-end">
        <button className="btn-dark" onClick={onClose}>Done</button>
      </div>
    </Modal>
  )
}

function SaveSearchModal({ req, onClose }: { req: Extract<ModalRequest, { kind: 'save-search' }>; onClose: () => void }) {
  const saveSearch = useBookmarkStore((s) => s.saveSearch)
  const [name, setName] = useState(req.summary.slice(0, 60))
  const navigate = useNavigate()
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    saveSearch({ name: name.trim(), query: req.query, summary: req.summary, resultCount: req.resultCount })
    onClose()
    toast.success('Search saved', { action: { label: 'View', onClick: () => navigate('/bookmarks?tab=searches') } })
  }
  return (
    <Modal title="Save Search" onClose={onClose} size="sm">
      <form onSubmit={submit}>
        <p className="mb-4 text-sm text-muted">Your search: <span className="text-ink">{req.summary}</span></p>
        <label htmlFor="ss-name" className="mb-2 block text-sm font-medium text-ink">Name</label>
        <input id="ss-name" data-autofocus className="field" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} required />
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-bookmark" disabled={!name.trim()}>Save Search</button>
        </div>
      </form>
    </Modal>
  )
}

function SearchTipsModal({ onClose }: { onClose: () => void }) {
  const rows: [string, string, string][] = [
    ['AND', 'Both words must appear (a space also means AND).', 'cheese AND cheddar'],
    ['OR', 'Either word may appear.', 'yogurt OR kefir'],
    ['NOT  /  w/o', 'Exclude cases containing the word.', '"cheese" w/o "mozzarella"'],
    ['W/S', 'Both words in the same sentence.', 'clinically W/S proven'],
    ['" "', 'Search an exact phrase.', '"made in USA"'],
    ['*', 'Match word endings.', 'advertis*'],
    ['( )', 'Group terms.', '(vitamin OR supplement) AND sleep'],
  ]
  return (
    <Modal title="Search Tips" onClose={onClose} size="md">
      <p className="mb-4 text-sm text-ink">Keyword Search looks through case titles, parties, issues and the full decision text. Operators are not case-sensitive.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-sand-300 text-xs uppercase tracking-wide text-muted">
              <th className="py-2 pr-4 font-semibold">Operator</th>
              <th className="py-2 pr-4 font-semibold">What it does</th>
              <th className="py-2 font-semibold">Example</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([op, what, ex]) => (
              <tr key={op} className="border-b border-sand last:border-0">
                <td className="py-2.5 pr-4 font-semibold whitespace-nowrap text-navy">{op}</td>
                <td className="py-2.5 pr-4">{what}</td>
                <td className="py-2.5 font-mono text-xs whitespace-nowrap text-cite">{ex}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 flex justify-end">
        <button className="btn-dark" onClick={onClose}>Got it <ChevronRight className="size-4" /></button>
      </div>
    </Modal>
  )
}

export default function ModalHost() {
  const { modal, close } = useModal()
  if (!modal) return null
  switch (modal.kind) {
    case 'share':
      return (
        <Modal title="Share Link to Case" onClose={close}>
          <p className="-mt-2 mb-4 line-clamp-2 text-sm text-muted">{modal.title}</p>
          <CopyField label="Link" value={modal.url} />
          <p className="mt-3 text-xs text-muted">Only people with an active Online Archive subscription can open this link.</p>
        </Modal>
      )
    case 'citation':
      return (
        <Modal title="Copy Citation Information" onClose={close}>
          <CopyField label="Citation" value={modal.citation} />
        </Modal>
      )
    case 'bookmark-case':
    case 'bookmark-report':
      return <BookmarkModal req={modal} onClose={close} />
    case 'save-search':
      return <SaveSearchModal req={modal} onClose={close} />
    case 'search-tips':
      return <SearchTipsModal onClose={close} />
    case 'alert':
      return (
        <Modal title={modal.title} onClose={close} size="sm" icon={<span className="flex size-8 items-center justify-center rounded-full bg-danger text-white"><AlertTriangle className="size-4" /></span>}>
          <p className="text-sm leading-relaxed text-ink">{modal.message}</p>
          <div className="mt-6 flex justify-end"><button className="btn-dark" onClick={close}>OK</button></div>
        </Modal>
      )
  }
}
