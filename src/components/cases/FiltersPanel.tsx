import { useEffect, useId, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Minus, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import { Checkbox, Select } from '../ui/primitives'
import { hasFilters, clearFilters } from '../../lib/queryParams'
import type { FilterOptions } from '../../services/caseService'
import type { CaseQuery, CaseSearchResult, FacetCount, ProgramCode, SortOption } from '../../services/types'

export type FilterKey = 'program' | 'caseType' | 'advertiser' | 'challenger' | 'product' | 'issue' | 'date' | 'industry'

const SORT_LABELS: Record<SortOption, string> = {
  relevance: 'Relevance',
  newest: 'Newest',
  oldest: 'Oldest',
  popular: 'Most Popular',
  title: 'Title (A–Z)',
}

function Section({ title, defaultOpen, active, children }: { title: string; defaultOpen?: boolean; active?: number; children: ReactNode }) {
  const [open, setOpen] = useState(!!defaultOpen || !!active)
  const id = useId()
  return (
    <section className="border-b border-sand py-4 last:border-0">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-left text-lg font-semibold text-navy">
          <span className="flex items-center gap-2">
            {title}
            {!!active && <span className="rounded-full bg-deep px-2 py-0.5 text-[11px] font-semibold text-white">{active}</span>}
          </span>
          {open ? <Minus className="size-4 text-ink" /> : <Plus className="size-4 text-ink" />}
        </button>
      </h3>
      {open && <div id={id} className="mt-2">{children}</div>}
    </section>
  )
}

function FacetList({ facets, selected, onChange }: { facets: FacetCount[]; selected: string[]; onChange: (v: string[]) => void }) {
  return (
    <div>
      {facets.map((f) => {
        const on = selected.includes(f.value)
        return (
          <Checkbox
            key={f.value}
            label={f.label}
            count={Number.isNaN(f.count) ? undefined : f.count}
            checked={on}
            disabled={!on && f.count === 0}
            onChange={(v) => onChange(v ? [...selected, f.value] : selected.filter((s) => s !== f.value))}
          />
        )
      })}
    </div>
  )
}

function PartyFilter({ label, values, options, onChange }: { label: string; values: string[]; options: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState('')
  const listId = useId()
  const add = (v: string) => {
    const t = v.trim()
    if (t && !values.some((x) => x.toLowerCase() === t.toLowerCase())) onChange([...values, t])
    setText('')
  }
  return (
    <div>
      <div className="relative">
        <input
          className="field pr-9"
          list={listId}
          value={text}
          aria-label={`Filter by ${label.toLowerCase()}`}
          placeholder={`Enter ${label} Name`}
          onChange={(e) => {
            const v = e.target.value
            // Picking from the datalist sets an exact option value - add it straight away.
            if (options.includes(v)) add(v)
            else setText(v)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add(text)
            }
          }}
        />
        <button type="button" aria-label={`Add ${label.toLowerCase()}`} onClick={() => add(text)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-navy">
          <Search className="size-4" />
        </button>
        <datalist id={listId}>
          {options.map((o) => <option key={o} value={o} />)}
        </datalist>
      </div>
      {values.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {values.map((v) => (
            <span key={v} className="chip">
              {v}
              <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))} className="text-muted hover:text-danger">
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

interface Props {
  query: CaseQuery
  facets?: CaseSearchResult['facets']
  options: FilterOptions
  sorts: SortOption[]
  order: FilterKey[]
  /** Sections open on first render (others start collapsed unless active). */
  openSections?: FilterKey[]
  onChange: (q: CaseQuery) => void
  /** Current result count, shown on the mobile "Show N cases" button. */
  total?: number
}

export default function FiltersPanel({ query, facets, options, sorts, order, openSections = [], onChange, total }: Props) {
  const sortId = useId()
  const [mobileOpen, setMobileOpen] = useState(false)
  const set = (patch: Partial<CaseQuery>) => onChange({ ...query, ...patch, page: 1 })
  const activeCount =
    (query.programs?.length ?? 0) + (query.caseTypes?.length ?? 0) + (query.advertiser?.length ?? 0) + (query.challenger?.length ?? 0) +
    (query.product ? 1 : 0) + (query.issues?.length ?? 0) + (query.industries?.length ?? 0) + (query.from || query.to ? 1 : 0)
  const sort = query.sort ?? (query.q ? 'relevance' : 'newest')
  const fallbackFacets = (values: string[]): FacetCount[] => values.map((v) => ({ value: v, label: v, count: NaN }))

  const sections: Record<FilterKey, ReactNode> = {
    program: (
      <Section key="program" title="Program" defaultOpen={openSections.includes('program')} active={query.programs?.length}>
        <FacetList
          facets={facets?.programs ?? options.programs.map((p) => ({ value: p.code, label: p.name, count: NaN }))}
          selected={query.programs ?? []}
          onChange={(v) => set({ programs: v as ProgramCode[] })}
        />
      </Section>
    ),
    caseType: (
      <Section key="caseType" title="Case Type" defaultOpen={openSections.includes('caseType')} active={query.caseTypes?.length}>
        <FacetList facets={facets?.caseTypes ?? fallbackFacets(options.caseTypes)} selected={query.caseTypes ?? []} onChange={(v) => set({ caseTypes: v })} />
      </Section>
    ),
    advertiser: (
      <Section key="advertiser" title="Advertiser" defaultOpen={openSections.includes('advertiser')} active={query.advertiser?.length}>
        <PartyFilter label="Advertiser" values={query.advertiser ?? []} options={options.advertisers} onChange={(v) => set({ advertiser: v })} />
      </Section>
    ),
    challenger: (
      <Section key="challenger" title="Challenger" defaultOpen={openSections.includes('challenger')} active={query.challenger?.length}>
        <PartyFilter label="Challenger" values={query.challenger ?? []} options={options.challengers} onChange={(v) => set({ challenger: v })} />
      </Section>
    ),
    product: (
      <Section key="product" title="Product" defaultOpen={openSections.includes('product')} active={query.product ? 1 : 0}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            set({ product: (new FormData(e.currentTarget).get('product') as string).trim() || undefined })
          }}
          className="relative"
        >
          <input key={query.product ?? ''} name="product" defaultValue={query.product} className="field pr-9" placeholder="Product Name" aria-label="Filter by product" />
          <button type="submit" aria-label="Apply product filter" className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-navy"><Search className="size-4" /></button>
        </form>
      </Section>
    ),
    issue: (
      <Section key="issue" title="Issue/Claim Type" defaultOpen={openSections.includes('issue')} active={query.issues?.length}>
        <FacetList facets={facets?.issues ?? fallbackFacets(options.issues)} selected={query.issues ?? []} onChange={(v) => set({ issues: v })} />
      </Section>
    ),
    date: (
      <Section key="date" title="Date Range" defaultOpen={openSections.includes('date')} active={query.from || query.to ? 1 : 0}>
        <div className="flex items-center gap-2">
          <input type="date" aria-label="From date" className="field min-w-0 flex-1 px-2 text-[13px]" value={query.from ?? ''} max={query.to} onChange={(e) => set({ from: e.target.value || undefined })} />
          <span className="text-sm text-ink">to</span>
          <input type="date" aria-label="To date" className="field min-w-0 flex-1 px-2 text-[13px]" value={query.to ?? ''} min={query.from} onChange={(e) => set({ to: e.target.value || undefined })} />
        </div>
        <p className="mt-1.5 text-xs text-muted">Leave the end date empty for “Today”.</p>
      </Section>
    ),
    industry: (
      <Section key="industry" title="Industry" defaultOpen={openSections.includes('industry')} active={query.industries?.length}>
        <FacetList facets={facets?.industries ?? fallbackFacets(options.industries)} selected={query.industries ?? []} onChange={(v) => set({ industries: v })} />
      </Section>
    ),
  }

  const body = (
    <>
      <div className="mb-0 flex items-center gap-3 bg-sand px-4 py-3">
        <label htmlFor={sortId} className="shrink-0 text-[13px] text-ink">Sort by:</label>
        <Select id={sortId} className="flex-1" value={sort} onChange={(e) => onChange({ ...query, sort: e.target.value as SortOption, page: 1 })}>
          {sorts.map((s) => <option key={s} value={s}>{SORT_LABELS[s]}</option>)}
        </Select>
      </div>
      <div>{order.map((k) => sections[k])}</div>
    </>
  )

  const clearButton = (
    <button
      type="button"
      onClick={() => onChange({ ...clearFilters(query), page: 1 })}
      disabled={!hasFilters(query)}
      className="text-[13px] font-semibold text-navy underline underline-offset-2 hover:text-cite disabled:text-muted disabled:no-underline"
    >
      Clear Filters
    </button>
  )

  return (
    <>
      {/* Desktop: sticky sidebar */}
      <aside aria-label="Filters" className="hidden lg:sticky lg:top-[104px] lg:block lg:max-h-[calc(100vh-120px)] lg:w-[300px] lg:shrink-0 lg:self-start lg:overflow-y-auto lg:border-r lg:border-sand lg:pr-6 [scrollbar-width:thin]">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-2xl font-light text-navy">Filters</h2>
          {clearButton}
        </div>
        {body}
      </aside>

      {/* Mobile / tablet: button + bottom sheet with a live result count */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-haspopup="dialog"
          className="flex w-full items-center justify-between rounded-lg bg-sand px-4 py-3 text-sm font-semibold text-navy"
        >
          <span className="flex items-center gap-2"><SlidersHorizontal className="size-4" /> Filters & Sort</span>
          {activeCount > 0 ? <span className="rounded-full bg-deep px-2 py-0.5 text-xs text-white">{activeCount} active</span> : <Plus className="size-4" />}
        </button>
        {mobileOpen && <MobileSheet onClose={() => setMobileOpen(false)} clear={clearButton} total={total}>{body}</MobileSheet>}
      </div>
    </>
  )
}

function MobileSheet({ children, onClose, clear, total }: { children: ReactNode; onClose: () => void; clear: ReactNode; total?: number }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end bg-navy/40 animate-fade-in" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="Filters and sort" className="flex max-h-[90vh] w-full flex-col rounded-t-2xl bg-white shadow-2xl animate-slide-in">
        <div className="flex items-center justify-between border-b border-sand px-5 py-4">
          <h2 className="text-xl font-medium text-navy">Filters & Sort</h2>
          <div className="flex items-center gap-4">
            {clear}
            <button type="button" onClick={onClose} aria-label="Close filters" className="rounded p-1 hover:bg-sand-50"><X className="size-5" /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-4 pt-3">{children}</div>
        <div className="border-t border-sand px-5 py-3">
          <button type="button" onClick={() => { onClose(); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="btn-dark w-full py-3 text-sm">
            {total === undefined ? 'Show results' : `Show ${total.toLocaleString()} ${total === 1 ? 'case' : 'cases'}`}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
