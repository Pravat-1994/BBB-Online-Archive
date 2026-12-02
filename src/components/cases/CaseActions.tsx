import { Bookmark, BookmarkCheck, Quote, Share2 } from 'lucide-react'
import { useModal } from '../../stores/uiStore'
import { isCaseBookmarked, useBookmarkStore } from '../../stores/bookmarkStore'
import { citationFor, shareUrlFor } from '../../services/caseService'
import type { CaseSummary } from '../../services/types'

/** Share / Citation / Bookmark buttons used on every case card and the case header. */
export default function CaseActions({ c, className = '' }: { c: CaseSummary; className?: string }) {
  const open = useModal((s) => s.open)
  const bookmarked = useBookmarkStore((s) => isCaseBookmarked(s.folders, c.id))
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <button className="btn-share" onClick={() => open({ kind: 'share', title: c.title, url: shareUrlFor(`/cases/${c.id}`) })} aria-label={`Share ${c.title}`}>
        <Share2 className="size-3.5" /> Share
      </button>
      <button className="btn-cite" onClick={() => open({ kind: 'citation', citation: citationFor(c) })} aria-label={`Citation for ${c.title}`}>
        <Quote className="size-3.5" /> Citation
      </button>
      <button
        className="btn-bookmark"
        onClick={() => open({ kind: 'bookmark-case', item: { id: c.id, title: c.title } })}
        aria-label={`${bookmarked ? 'Edit bookmark for' : 'Bookmark'} ${c.title}`}
      >
        {bookmarked ? <BookmarkCheck className="size-3.5" /> : <Bookmark className="size-3.5" />}
        {bookmarked ? 'Bookmarked' : 'Bookmark'}
      </button>
    </div>
  )
}
