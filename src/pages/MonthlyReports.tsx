import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Bookmark, BookmarkCheck, ChevronLeft, FileText, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState, ErrorState, Select, Spinner } from '../components/ui/primitives'
import { useAsync } from '../lib/useAsync'
import { listMonthlyReports, listReportYears } from '../services/reportService'
import { shareUrlFor } from '../services/caseService'
import { useModal } from '../stores/uiStore'
import { isReportBookmarked, useBookmarkStore } from '../stores/bookmarkStore'
import type { MonthlyReport } from '../services/types'

function ReportRow({ r }: { r: MonthlyReport }) {
  const open = useModal((s) => s.open)
  const bookmarked = useBookmarkStore((s) => isReportBookmarked(s.folders, r.id))
  const openPdf = () => {
    // TODO(Decisions): open the published PDF (BRD §5.4) from the report's file reference.
    toast.info(`Sample data: “${r.title}” PDF will open here once reports are published from Decisions.`)
  }
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-sand-300 px-5 py-4 transition-colors hover:bg-sand/60 sm:flex-row sm:items-center sm:justify-between">
      <button onClick={openPdf} className="flex items-center gap-3 text-left text-lg font-semibold text-navy hover:underline">
        <FileText className="size-5 shrink-0 text-cite" aria-hidden />
        {r.title}
      </button>
      <div className="flex gap-2">
        <button className="btn-share" onClick={() => open({ kind: 'share', title: r.title, url: shareUrlFor(`/monthly-reports?year=${r.year}#${r.id}`) })} aria-label={`Share ${r.title}`}>
          <Share2 className="size-3.5" /> Share
        </button>
        <button className="btn-bookmark" onClick={() => open({ kind: 'bookmark-report', item: { id: r.id, title: r.title } })} aria-label={`Bookmark ${r.title}`}>
          {bookmarked ? <BookmarkCheck className="size-3.5" /> : <Bookmark className="size-3.5" />}
          {bookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>
      </div>
    </li>
  )
}

/** Monthly Case Reports. Mockup P3 page 3. */
export default function MonthlyReports() {
  const [params, setParams] = useSearchParams()
  const years = useAsync(listReportYears, [])
  const year = Number(params.get('year')) || years.data?.[0] || new Date().getFullYear()
  const reports = useAsync(() => listMonthlyReports(year), [year])
  const currentYear = new Date().getFullYear()

  useEffect(() => {
    document.title = 'Monthly Case Reports · BBB Online Archive'
  }, [])

  return (
    <div className="pb-4 pt-6 md:pt-10">
      <h1 className="page-title mb-8 md:mb-12">Monthly Case Reports</h1>
      <div className="flex flex-col gap-6 border-t border-sand lg:flex-row lg:gap-8">
        <aside className="lg:w-[300px] lg:shrink-0 lg:border-r lg:border-sand">
          <div className="flex items-center gap-3 bg-sand px-4 py-3">
            <label htmlFor="report-year" className="text-[13px] text-ink">Year:</label>
            <Select id="report-year" className="flex-1" value={year} onChange={(e) => setParams({ year: e.target.value })}>
              {(years.data ?? [year]).map((y) => <option key={y} value={y}>{y}{y === currentYear ? ' (YTD)' : ''}</option>)}
            </Select>
          </div>
          <Link to="/library" className="mt-4 hidden items-center gap-1 px-4 text-[13px] font-medium text-cite hover:underline lg:inline-flex">
            <ChevronLeft className="size-4" /> Back to Case Library
          </Link>
        </aside>
        <section aria-label={`${year} reports`} className="min-w-0 flex-1 lg:pt-6">
          {reports.error ? (
            <ErrorState message={reports.error.message} onRetry={reports.reload} />
          ) : !reports.data || reports.loading ? (
            <Spinner label="Loading reports…" />
          ) : reports.data.length === 0 ? (
            <EmptyState title={`No reports published for ${year} yet`}>Monthly reports are published early in the following month.</EmptyState>
          ) : (
            <ul className="space-y-4">{reports.data.map((r) => <ReportRow key={r.id} r={r} />)}</ul>
          )}
        </section>
      </div>
    </div>
  )
}
