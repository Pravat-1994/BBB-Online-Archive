import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { toast } from 'sonner'
import CaseActions from '../components/cases/CaseActions'
import FiltersPanel from '../components/cases/FiltersPanel'
import { ExpandedToggle, ResultsList } from '../components/cases/ResultsView'
import { EmptyState, ErrorState, Spinner } from '../components/ui/primitives'
import { useAsync } from '../lib/useAsync'
import { useUrlQuery } from '../lib/useUrlQuery'
import { formatShortDate, queryToParams } from '../lib/queryParams'
import { getCase, getFilterOptions, searchRelatedCases, type FilterOptions } from '../services/caseService'
import { useResultsNav } from '../stores/uiStore'
import type { CaseBlock, CaseSection, OACase } from '../services/types'

type Tab = 'content' | 'press-release' | 'abstract' | 'related'
const TABS: { id: Tab; label: string }[] = [
  { id: 'content', label: 'Case Content' },
  { id: 'press-release', label: 'Press Release' },
  { id: 'abstract', label: 'Abstract' },
  { id: 'related', label: 'Related Cases' },
]
const EMPTY_OPTIONS: FilterOptions = { programs: [], caseTypes: [], issues: [], industries: [], advertisers: [], challengers: [] }

function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - 110
  window.scrollTo({ top, behavior: 'smooth' })
  el.focus({ preventScroll: true })
}

/** Renders text with [^n] footnote markers as linked superscripts. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/\[\^(\d+)\]/)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <sup key={i} id={`fnref-${p}-${i}`}>
            <a href={`#fn-${p}`} onClick={(e) => { e.preventDefault(); scrollToId(`fn-${p}`) }} aria-label={`Footnote ${p}`}>{p}</a>
          </sup>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  )
}

function Blocks({ blocks }: { blocks: CaseBlock[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        b.type === 'p' ? <p key={i}><RichText text={b.text} /></p> : <ul key={i}>{b.items.map((it) => <li key={it}><RichText text={it} /></li>)}</ul>,
      )}
    </>
  )
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    if (!els.length || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-110px 0px -60% 0px' },
    )
    els.forEach((e) => obs.observe(e))
    return () => obs.disconnect()
  }, [ids])
  return active
}

function CaseContent({ c }: { c: OACase }) {
  const all = useMemo(() => c.sections.flatMap((s) => [s, ...(s.subsections ?? [])]), [c])
  const ids = useMemo(() => all.map((s) => s.id), [all])
  const active = useActiveSection(ids)
  const tocItem = (s: CaseSection, sub: boolean) => (
    <a
      key={s.id}
      href={`#${s.id}`}
      onClick={(e) => { e.preventDefault(); scrollToId(s.id) }}
      aria-current={active === s.id ? 'location' : undefined}
      className={`block py-0.5 transition-colors hover:text-cite ${sub ? 'text-[13px]' : 'text-xl font-light'} ${active === s.id ? 'font-semibold text-navy' : 'text-ink'}`}
    >
      {s.title}
    </a>
  )
  return (
    <div className="flex flex-col gap-8 lg:flex-row">
      <nav aria-label="Case sections" className="lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:w-[300px] lg:shrink-0 lg:self-start lg:overflow-y-auto lg:border-r lg:border-sand lg:pr-6">
        <details className="rounded-lg bg-sand-50 p-4 lg:hidden">
          <summary className="cursor-pointer text-sm font-semibold text-navy">Jump to section</summary>
          <div className="mt-2 space-y-2">{c.sections.map((s) => <div key={s.id}>{tocItem(s, false)}{s.subsections?.map((x) => tocItem(x, true))}</div>)}</div>
        </details>
        <div className="hidden lg:block">
          {c.sections.map((s) => (
            <div key={s.id} className="border-b border-sand py-4 first:pt-0 last:border-0">
              {tocItem(s, false)}
              {s.subsections && <div className="mt-1.5 space-y-0.5">{s.subsections.map((x) => tocItem(x, true))}</div>}
            </div>
          ))}
        </div>
      </nav>
      <article className="case-prose min-w-0 max-w-4xl flex-1">
        {c.sections.map((s) => (
          <section key={s.id}>
            <h2 id={s.id} tabIndex={-1} className="scroll-mt-28 outline-none">{s.title}</h2>
            <Blocks blocks={s.blocks} />
            {s.subsections?.map((x) => (
              <section key={x.id}>
                <h3 id={x.id} tabIndex={-1} className="scroll-mt-28 outline-none">{x.title}</h3>
                <Blocks blocks={x.blocks} />
              </section>
            ))}
          </section>
        ))}
        {c.footnotes.length > 0 && (
          <section aria-label="Footnotes" className="mt-10 border-t border-sand pt-4">
            <h2 className="!text-base !font-semibold">Footnotes</h2>
            <ol className="list-none space-y-2 pl-0 text-[13px] leading-relaxed text-ink">
              {c.footnotes.map((f) => (
                <li key={f.n} id={`fn-${f.n}`} tabIndex={-1} className="scroll-mt-28 rounded outline-none focus:bg-hl/40">
                  <span className="mr-1 font-semibold text-cite">{f.n}.</span> {f.text}
                </li>
              ))}
            </ol>
          </section>
        )}
      </article>
    </div>
  )
}

function Prose({ title, paragraphs, empty }: { title: string; paragraphs: string[]; empty: string }) {
  return (
    <article className="case-prose max-w-4xl">
      <h2>{title}</h2>
      {paragraphs.length ? paragraphs.map((p) => <p key={p}>{p}</p>) : <p className="text-muted">{empty}</p>}
    </article>
  )
}

function RelatedCases({ id }: { id: string }) {
  const [query, setQuery] = useUrlQuery()
  const key = queryToParams(query).toString()
  const result = useAsync(() => searchRelatedCases(id, query), [id, key])
  const options = useAsync(getFilterOptions, [])
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
      <FiltersPanel
        query={query}
        facets={result.data?.facets}
        total={result.data?.total}
        options={options.data ?? EMPTY_OPTIONS}
        sorts={['relevance', 'newest', 'oldest', 'title']}
        order={['advertiser', 'challenger', 'product', 'issue', 'date', 'industry', 'caseType', 'program']}
        openSections={['advertiser', 'date', 'program']}
        onChange={setQuery}
      />
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex justify-end"><ExpandedToggle /></div>
        <ResultsList
          result={result.data}
          loading={result.loading}
          error={result.error}
          onRetry={result.reload}
          query={query}
          setQuery={setQuery}
          navLabel="Related Cases"
          empty={<EmptyState title="No related cases found">Related cases share an advertiser, product type or issue with this case.</EmptyState>}
        />
      </div>
    </div>
  )
}

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[15px] text-ink">
      <span className="font-semibold">{label}:</span>
      {children}
    </div>
  )
}

/** Case Detail. Mockup P3 pages 10-12. */
export default function CaseDetail() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'content') as Tab
  const { data: c, error, loading, reload } = useAsync(() => getCase(id), [id])
  const nav = useResultsNav()
  const index = nav.ids.indexOf(id)
  const prevId = index > 0 ? nav.ids[index - 1] : undefined
  const nextId = index >= 0 && index < nav.ids.length - 1 ? nav.ids[index + 1] : undefined

  useEffect(() => {
    if (c) document.title = `${c.program} Case #${c.caseNumber} · BBB Online Archive`
  }, [c])

  if (error) return <ErrorState message={error.message} onRetry={reload} />
  if (loading && !c) return <Spinner label="Loading case…" />
  if (!c || c.id !== id) {
    if (loading) return <Spinner label="Loading case…" />
    return (
      <EmptyState title="Case not found">
        <p className="mb-3">This case may have been removed or the link is incorrect.</p>
        <Link className="link" to="/library">Go to the Case Library</Link>
      </EmptyState>
    )
  }

  const setTab = (t: Tab) => setParams(t === 'content' ? {} : { tab: t }, { replace: true })
  const downloadPdf = () => {
    // TODO(Decisions): use the case's PdfUri (CaseRecord.PdfUri) once real files are attached.
    if (/^https?:/.test(c.pdfUrl)) window.open(c.pdfUrl, '_blank', 'noopener')
    else {
      toast.info('Sample data has no PDF attached - opening the print view instead.')
      setTimeout(() => window.print(), 300)
    }
  }

  return (
    <div className="pb-4 pt-2 md:pt-4">
      <section className="rounded-[28px] bg-sand px-5 py-6 sm:px-8 sm:py-7">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl border border-sand-300 bg-white/60 px-3 py-2 text-[13px] text-ink">{c.program} Case #{c.caseNumber}</span>
            <span className="rounded-xl bg-white px-4 py-2 text-[15px] font-semibold text-ink"><time dateTime={c.date}>{formatShortDate(c.date)}</time></span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => navigate(nav.backTo ?? '/library')} className="btn-dark">
              <ChevronLeft className="size-4" /> Back to {nav.backTo ? nav.label : 'Case Library'}
            </button>
            {index >= 0 && nav.ids.length > 1 && (
              <div className="flex items-center gap-2 text-[13px] text-ink">
                <button aria-label="Previous case" disabled={!prevId} onClick={() => prevId && navigate(`/cases/${prevId}`)} className="flex size-7 items-center justify-center rounded-full bg-navy text-white disabled:bg-sand-300 disabled:text-white">
                  <ChevronLeft className="size-4" />
                </button>
                <span aria-live="polite"><strong>{index + 1}</strong> of <strong>{nav.ids.length.toLocaleString()}</strong> {nav.label === 'Results' ? 'Results' : 'Cases'}</span>
                <button aria-label="Next case" disabled={!nextId} onClick={() => nextId && navigate(`/cases/${nextId}`)} className="flex size-7 items-center justify-center rounded-full bg-navy text-white disabled:bg-sand-300 disabled:text-white">
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </div>
          <CaseActions c={c} />
        </div>

        <h1 className="mt-6 text-2xl font-semibold leading-snug text-navy sm:text-[28px]">{c.title}</h1>
        <div className="mt-5 space-y-3">
          <Meta label="Advertiser">{c.advertiser}</Meta>
          <Meta label="Challenger">{c.challenger}</Meta>
          <Meta label="Issues">{c.issues.map((i) => <Link key={i} to={`/library?issue=${encodeURIComponent(i)}`} className="rounded-full bg-white px-3 py-1 text-xs text-ink hover:underline">{i}</Link>)}</Meta>
          <Meta label="Disposition">{c.disposition}</Meta>
        </div>
      </section>

      <div className="no-print sticky top-[72px] z-30 -mx-4 mt-6 flex flex-col-reverse gap-3 border-b-2 border-navy bg-white/95 px-4 pt-2 backdrop-blur sm:-mx-6 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:top-[88px]">
        <div role="tablist" aria-label="Case sections" className="-mb-0.5 flex overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="case-tabpanel"
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap rounded-t-[22px] px-5 py-3 text-base transition-colors sm:px-7 sm:text-xl ${tab === t.id ? 'bg-navy font-semibold text-white' : 'font-light text-ink hover:text-navy'}`}
            >
              {t.label}
              {t.id === 'related' && c.relatedIds.length > 0 && <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${tab === t.id ? 'bg-white/20' : 'bg-sand'}`}>{c.relatedIds.length}</span>}
            </button>
          ))}
        </div>
        <button onClick={downloadPdf} className="btn-dark mb-2 self-end"><Download className="size-4" /> Download Case PDF</button>
      </div>

      <div role="tabpanel" id="case-tabpanel" aria-labelledby={`tab-${tab}`} className="pt-6">
        {tab === 'content' && <CaseContent c={c} />}
        {tab === 'press-release' && <Prose title="Press Release" paragraphs={c.documents.includes('Press Release') ? c.pressRelease : []} empty="No press release was issued for this case." />}
        {tab === 'abstract' && <Prose title="Abstract" paragraphs={c.documents.includes('Abstract') ? c.abstract : []} empty="No abstract is available for this case." />}
        {tab === 'related' && <RelatedCases id={c.id} />}
      </div>
    </div>
  )
}
