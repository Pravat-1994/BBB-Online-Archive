import { useRef, useState, type FormEvent } from 'react'
import { useSlashShortcut } from '../../lib/useSlashShortcut'
import { Link, useNavigate } from 'react-router'
import { Search, SlidersHorizontal } from 'lucide-react'

/** Keyword box on the Case Library that jumps straight to search results. */
export default function QuickSearch() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const ref = useRef<HTMLInputElement>(null)
  useSlashShortcut()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const text = q.trim()
    if (!text) {
      ref.current?.focus()
      return
    }
    navigate(`/search/results?${new URLSearchParams({ q: text })}`)
  }

  return (
    <form role="search" onSubmit={submit} className="mx-auto flex w-full max-w-3xl flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <label htmlFor="quick-search" className="sr-only">Search all cases</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          ref={ref}
          id="quick-search"
          type="search"
          data-shortcut="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search case text, parties, products…"
          className="h-12 w-full rounded-full border border-sand-300 bg-white pl-12 pr-24 text-[15px] text-ink shadow-sm placeholder:text-muted/80 focus:border-cite focus:outline-none focus:ring-2 focus:ring-cite/20"
        />
        <kbd className="pointer-events-none absolute right-24 top-1/2 hidden -translate-y-1/2 rounded border border-sand-300 bg-sand-50 px-1.5 text-[11px] text-muted md:block" aria-hidden>/</kbd>
        <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-700">
          Search
        </button>
      </div>
      <Link to="/search" className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap px-2 text-[13px] font-semibold text-cite hover:underline">
        <SlidersHorizontal className="size-4" /> Advanced search
      </Link>
    </form>
  )
}
