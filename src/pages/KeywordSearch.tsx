import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { BookMarked, ChevronRight, Search } from 'lucide-react'
import MultiSelect from '../components/ui/MultiSelect'
import { Select } from '../components/ui/primitives'
import { useAsync } from '../lib/useAsync'
import { paramsToQuery, queryToParams } from '../lib/queryParams'
import { getFilterOptions } from '../services/caseService'
import { useModal, usePrefsStore } from '../stores/uiStore'
import { useSlashShortcut } from '../lib/useSlashShortcut'
import type { CaseQuery, ProgramCode } from '../services/types'

function Field({ label, htmlFor, children, className = '' }: { label: string; htmlFor?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      {htmlFor ? <label htmlFor={htmlFor} className="mb-1.5 block text-sm text-ink">{label}</label> : <span className="mb-1.5 block text-sm text-ink">{label}</span>}
      {children}
    </div>
  )
}

/** Keyword Search form. Mockup P3 page 4. "Modify Search" returns here with the form prefilled. */
export default function KeywordSearch() {
  const [params] = useSearchParams()
  const initial = paramsToQuery(params)
  const navigate = useNavigate()
  const openModal = useModal((s) => s.open)
  const options = useAsync(getFilterOptions, [])
  const ids = { q: useId(), adv: useId(), op: useId(), chal: useId(), product: useId(), type: useId(), from: useId(), to: useId() }

  const [form, setForm] = useState<CaseQuery>({
    q: initial.q ?? '',
    advertiser: initial.advertiser ?? [],
    challenger: initial.challenger ?? [],
    partyOperator: initial.partyOperator ?? 'and',
    product: initial.product ?? '',
    issues: initial.issues ?? [],
    industries: initial.industries ?? [],
    caseTypes: initial.caseTypes ?? [],
    programs: initial.programs ?? [],
    from: initial.from ?? '',
    to: initial.to ?? '',
  })
  const set = (patch: Partial<CaseQuery>) => setForm((f) => ({ ...f, ...patch }))
  const [error, setError] = useState('')
  const { recentSearches, clearRecentSearches } = usePrefsStore()
  useSlashShortcut()

  useEffect(() => {
    document.title = 'Keyword Search · BBB Online Archive'
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const q: CaseQuery = {
      ...form,
      q: form.q?.trim() || undefined,
      product: form.product?.trim() || undefined,
      advertiser: form.advertiser?.map((s) => s.trim()).filter(Boolean),
      challenger: form.challenger?.map((s) => s.trim()).filter(Boolean),
      from: form.from || undefined,
      to: form.to || undefined,
      partyOperator: form.partyOperator === 'or' ? 'or' : undefined,
      sort: initial.sort,
    }
    const anything = q.q || q.product || q.advertiser?.length || q.challenger?.length || q.issues?.length || q.industries?.length || q.caseTypes?.length || q.programs?.length || q.from || q.to
    if (!anything) {
      setError('Enter a keyword or choose at least one filter.')
      return
    }
    if (q.from && q.to && q.from > q.to) {
      setError('The start date must be on or before the end date.')
      return
    }
    navigate(`/search/results?${queryToParams(q)}`)
  }

  const opts = options.data
  return (
    <div className="pt-2 md:pt-4">
      <div className="rounded-[28px] bg-gradient-to-br from-sand-300/80 via-sand to-sand-50 px-4 pb-10 pt-10 sm:px-8 md:px-16 md:pt-14">
        <div className="mx-auto max-w-4xl">
          <h1 className="page-title">Keyword Search</h1>
          <p className="mt-3 text-center text-[13px] text-ink">
            Tip! Search supports <strong>AND, OR, NOT, W/S</strong>.{' '}
            <button type="button" className="link inline-flex items-center" onClick={() => openModal({ kind: 'search-tips' })}>
              More Search Tips <ChevronRight className="size-3.5" />
            </button>
          </p>

          <form onSubmit={submit} noValidate className="mt-6">
            <div className="relative">
              <label htmlFor={ids.q} className="sr-only">Keywords</label>
              <input
                id={ids.q}
                type="search"
                data-shortcut="search"
                autoFocus
                value={form.q}
                onChange={(e) => { set({ q: e.target.value }); setError('') }}
                placeholder="Search"
                className="h-16 w-full rounded-xl border border-transparent bg-white pl-6 pr-16 text-xl font-light text-ink shadow-sm placeholder:text-muted/70 focus:border-cite focus:outline-none focus:ring-2 focus:ring-cite/20"
              />
              <button type="submit" aria-label="Search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted hover:bg-sand-50 hover:text-navy">
                <Search className="size-6" />
              </button>
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              {recentSearches.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5" aria-label="Recent searches">
                  <span className="mr-1 text-xs font-semibold text-ink">Recent:</span>
                  {recentSearches.map((r) => (
                    <button key={r} type="button" onClick={() => navigate(`/search/results?${new URLSearchParams({ q: r })}`)} className="max-w-56 truncate rounded-full bg-white/80 px-3 py-1 text-xs text-ink ring-1 ring-sand-300 hover:bg-white hover:ring-cite">
                      {r}
                    </button>
                  ))}
                  <button type="button" onClick={clearRecentSearches} className="ml-1 text-xs text-muted underline hover:text-navy">Clear</button>
                </div>
              ) : <span />}
              <Link to="/bookmarks?tab=searches" className="btn-dark gap-2 py-1.5 text-premium">
                <BookMarked className="size-4" /> Your Saved Searches <ChevronRight className="size-4" />
              </Link>
            </div>

            <h2 className="mb-4 mt-2 text-2xl font-medium text-navy">Filters</h2>
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-12">
              <Field label="Advertiser" htmlFor={ids.adv} className="md:col-span-5">
                <input id={ids.adv} list={`${ids.adv}-l`} className="field" placeholder="Company Name" value={form.advertiser?.[0] ?? ''} onChange={(e) => set({ advertiser: [e.target.value] })} />
                <datalist id={`${ids.adv}-l`}>{opts?.advertisers.map((a) => <option key={a} value={a} />)}</datalist>
              </Field>
              <Field label="Operator" htmlFor={ids.op} className="md:col-span-2">
                <Select id={ids.op} value={form.partyOperator} onChange={(e) => set({ partyOperator: e.target.value as 'and' | 'or' })}>
                  <option value="and">and</option>
                  <option value="or">or</option>
                </Select>
              </Field>
              <Field label="Challenger" htmlFor={ids.chal} className="md:col-span-5">
                <input id={ids.chal} list={`${ids.chal}-l`} className="field" placeholder="Company Name" value={form.challenger?.[0] ?? ''} onChange={(e) => set({ challenger: [e.target.value] })} />
                <datalist id={`${ids.chal}-l`}>{opts?.challengers.map((a) => <option key={a} value={a} />)}</datalist>
              </Field>

              <Field label="Product" htmlFor={ids.product} className="md:col-span-5">
                <input id={ids.product} className="field" placeholder="Product Name" value={form.product} onChange={(e) => set({ product: e.target.value })} />
              </Field>
              <Field label="Issue/Claim Type" className="md:col-span-7">
                <MultiSelect label="Issue/Claim Type" options={(opts?.issues ?? []).map((v) => ({ value: v, label: v }))} value={form.issues ?? []} onChange={(issues) => set({ issues })} />
              </Field>

              <Field label="Date Range" className="md:col-span-5">
                <div className="flex items-center gap-2">
                  <input id={ids.from} aria-label="From date" type="date" className="field" value={form.from} max={form.to || undefined} onChange={(e) => { set({ from: e.target.value }); setError('') }} />
                  <span className="text-sm text-ink">to</span>
                  <input id={ids.to} aria-label="To date (leave empty for today)" type="date" className="field" value={form.to} min={form.from || undefined} onChange={(e) => { set({ to: e.target.value }); setError('') }} />
                </div>
              </Field>
              <Field label="Industry" className="md:col-span-7">
                <MultiSelect label="Industry" options={(opts?.industries ?? []).map((v) => ({ value: v, label: v }))} value={form.industries ?? []} onChange={(industries) => set({ industries })} />
              </Field>

              <Field label="Case Type" className="md:col-span-5">
                <MultiSelect label="Case Type" options={(opts?.caseTypes ?? []).map((v) => ({ value: v, label: v }))} value={form.caseTypes ?? []} onChange={(caseTypes) => set({ caseTypes })} />
              </Field>
              <Field label="Program" className="md:col-span-7">
                <MultiSelect label="Program" options={(opts?.programs ?? []).map((p) => ({ value: p.code, label: p.name }))} value={form.programs ?? []} onChange={(programs) => set({ programs: programs as ProgramCode[] })} />
              </Field>
            </div>

            {error && <p role="alert" className="mt-4 text-sm font-medium text-danger">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                className="btn-outline px-4 py-2"
                onClick={() => {
                  setForm({ q: '', advertiser: [], challenger: [], partyOperator: 'and', product: '', issues: [], industries: [], caseTypes: [], programs: [], from: '', to: '' })
                  setError('')
                }}
              >
                Clear
              </button>
              <button type="submit" className="btn-dark px-5 py-2"><Search className="size-4" /> Search</button>
            </div>
          </form>

          <section className="mt-10 border-t border-sand-300 pt-8">
            <h2 className="mb-3 text-2xl font-medium text-navy">Copyright Statement</h2>
            <p className="text-sm leading-relaxed text-ink">
              By accessing the National Advertising Division Online Archive, you acknowledge that you have read and understood the Copyright Statement.
              The decisions in the Online Archive are the sole property of BBB National Programs. Access to these decisions is provided for instructional
              or educational purposes with the permission of BBB National Programs. The decisions may not be used, published, reproduced, or redistributed
              without the prior express written consent of the National Advertising Division of BBB National Programs.
            </p>
            <p className="mt-4 text-sm text-ink">For questions or issues, email <a className="link" href="mailto:oa@bbbnp.org">oa@bbbnp.org</a>.</p>
          </section>
        </div>
      </div>
    </div>
  )
}
