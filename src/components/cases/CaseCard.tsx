import { useId, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import CaseActions from './CaseActions'
import Highlight from './Highlight'
import { InfoTip } from '../ui/primitives'
import { formatShortDate } from '../../lib/queryParams'
import type { CaseDocumentKind, SearchHit } from '../../services/types'

const DOC_TAB: Record<CaseDocumentKind, string> = {
  'Press Release': 'press-release',
  'Case Report': 'content',
  Abstract: 'abstract',
}

export function RelevanceBadge({ score }: { score: number }) {
  const tone = score >= 67 ? 'bg-score-high' : score >= 34 ? 'bg-score-mid' : 'bg-score-low'
  const word = score >= 67 ? 'High' : score >= 34 ? 'Medium' : 'Low'
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold leading-tight text-ink">
        Search
        <br />
        <span className="inline-flex items-center gap-1">Relevance <InfoTip label="About search relevance">How closely the case matches your keywords, from 1 to 100. Titles and parties count more than body text.</InfoTip></span>
      </span>
      <span className={`flex h-10 min-w-12 items-center justify-center rounded-xl px-2 text-xl font-bold tabular-nums text-white ${tone}`} title={`${word} relevance`}>
        {score}
        <span className="sr-only"> out of 100, {word.toLowerCase()} relevance</span>
      </span>
    </div>
  )
}

type DetailTab = 'details' | 'highlights' | 'takeaways'

interface Props {
  hit: SearchHit
  terms?: string[]
  expanded: boolean
  /** Show "Case Documents" chips (search results). */
  showDocuments?: boolean
  onOpen?: () => void
}

export default function CaseCard({ hit, terms = [], expanded, showDocuments, onOpen }: Props) {
  const c = hit.case
  const hasHighlights = !!hit.highlight
  const [tab, setTab] = useState<DetailTab>(hasHighlights ? 'highlights' : 'details')
  const tabsId = useId()
  const tabs: { id: DetailTab; label: string }[] = [
    { id: 'details', label: 'Case Details' },
    ...(hasHighlights ? [{ id: 'highlights' as const, label: 'Case Highlights' }] : []),
    { id: 'takeaways', label: 'Key Takeaways' },
  ]
  const navigate = useNavigate()
  const openFromCard = (e: ReactMouseEvent) => {
    const t = e.target as HTMLElement
    if (t.closest('a,button,input,select,[role=tab],[role=tabpanel]')) return
    if (window.getSelection()?.toString()) return // let people select text
    onOpen?.()
    navigate(`/cases/${c.id}`)
  }
  const parties = c.challenger.endsWith('Monitoring') ? `${c.challenger} · ${c.advertiser}` : `${c.challenger} vs. ${c.advertiser}`

  return (
    <article onClick={openFromCard} className="group cursor-pointer overflow-hidden rounded-xl border border-sand-300 bg-white transition-[background-color,box-shadow] hover:bg-sand/70 hover:shadow-[0_2px_12px_rgba(39,40,57,0.08)] focus-within:border-cite/50">
      <div className="inline-block rounded-br-xl bg-sand px-5 py-2 text-[13px] font-semibold text-ink transition-colors group-hover:bg-white">
        <time dateTime={c.date}>{formatShortDate(c.date)}</time>
      </div>
      <div className="px-4 pb-4 pt-3 sm:px-5">
        <h3 className="text-lg font-semibold leading-snug text-navy sm:text-[19px]">
          <Link to={`/cases/${c.id}`} onClick={onOpen} className="hover:underline focus-visible:underline">
            <Highlight text={c.title} terms={terms} />
          </Link>
        </h3>
        <p className="mt-1 text-[13px] text-ink">
          <Highlight text={parties} terms={terms} />
        </p>

        {(showDocuments || expanded) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="mr-1 font-semibold text-ink">Case Documents:</span>
            {c.documents.map((d) => (
              <Link key={d} to={`/cases/${c.id}?tab=${DOC_TAB[d]}`} onClick={onOpen} className="chip hover:bg-sky-50 hover:underline group-hover:bg-white">
                {d}
              </Link>
            ))}
          </div>
        )}

        {expanded && (
          <div className="mt-4 rounded-lg bg-white shadow-[0_1px_6px_rgba(39,40,57,0.18)]">
            <div role="tablist" aria-label="Case summary" className="flex overflow-x-auto border-b border-sand px-2">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  id={`${tabsId}-${t.id}`}
                  aria-selected={tab === t.id}
                  aria-controls={`${tabsId}-panel`}
                  onClick={() => setTab(t.id)}
                  className={`whitespace-nowrap px-3 py-2.5 text-[13px] transition-colors ${tab === t.id ? 'rounded-t-md bg-sand font-semibold text-navy' : 'text-ink hover:text-navy'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div role="tabpanel" id={`${tabsId}-panel`} style={{ cursor: 'auto' }} aria-labelledby={`${tabsId}-${tab}`} className="min-h-28 px-4 py-4 text-sm leading-relaxed text-ink sm:px-5">
              {tab === 'details' && (
                <dl className="space-y-1.5">
                  <div><dt className="inline font-semibold">Issues: </dt><dd className="inline">{c.issues.join(', ')}</dd></div>
                  <div><dt className="inline font-semibold">Product Type: </dt><dd className="inline">{c.productType}</dd></div>
                  <div><dt className="inline font-semibold">Disposition: </dt><dd className="inline">{c.disposition}</dd></div>
                  <div><dt className="inline font-semibold">Case Type: </dt><dd className="inline">{c.caseType}</dd></div>
                </dl>
              )}
              {tab === 'highlights' && hit.highlight && (
                <p>“<Highlight text={hit.highlight} terms={terms} />”</p>
              )}
              {tab === 'takeaways' && (
                <ul className="list-disc space-y-1.5 pl-5">
                  {c.keyTakeaways.map((k) => <li key={k}>{k}</li>)}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      <div className={`flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${hit.relevance !== undefined ? 'border-t border-sand pt-3' : ''}`}>
        <div className="flex items-center gap-4">
          {hit.relevance !== undefined && <RelevanceBadge score={hit.relevance} />}
          <span className="chip group-hover:bg-white">{c.program} Case #{c.caseNumber}</span>
        </div>
        <CaseActions c={c} />
      </div>
    </article>
  )
}
