import { useState, type ReactNode, type SelectHTMLAttributes } from 'react'
import { AlertTriangle, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Info, LoaderCircle, SearchX } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'

export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip delayDuration={150}>
      <TooltipTrigger asChild>
        <button type="button" aria-label={label} className="inline-flex rounded-full text-muted hover:text-navy">
          <Info className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipPrimitive.Portal>
        <TooltipContent side="bottom" sideOffset={6} className="z-50 max-w-xs rounded-md bg-navy px-3 py-2 text-xs leading-snug text-white shadow-lg animate-fade-in">
          {children}
          <TooltipPrimitive.Arrow className="fill-navy" />
        </TooltipContent>
      </TooltipPrimitive.Portal>
    </Tooltip>
  )
}

export function Toggle({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; id?: string }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${checked ? 'bg-sky' : 'bg-sand-300'}`}
    >
      <span className={`inline-block size-4 rounded-full shadow transition-transform ${checked ? 'translate-x-[18px] bg-navy' : 'translate-x-0.5 bg-muted'}`} />
    </button>
  )
}

export function Select({ className = '', children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={`relative ${className}`}>
      <select {...rest} className="field appearance-none pr-9">
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink" />
    </div>
  )
}

export function Checkbox({ checked, disabled, onChange, label, count }: { checked: boolean; disabled?: boolean; onChange: (v: boolean) => void; label: string; count?: number }) {
  return (
    <label className={`flex items-start gap-3 py-1.5 text-[13px] leading-snug ${disabled ? 'cursor-not-allowed text-muted' : 'cursor-pointer text-ink'}`}>
      <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className={`mt-px flex size-4 shrink-0 items-center justify-center rounded-[3px] border peer-focus-visible:ring-2 peer-focus-visible:ring-cite ${
          checked ? 'border-navy bg-navy text-white' : disabled ? 'border-sand-300 bg-sand' : 'border-ink/60 bg-white'
        }`}
      >
        {checked && <Check className="size-3" strokeWidth={3} />}
      </span>
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="min-w-7 rounded-full bg-sand px-2 py-0.5 text-center text-[11px] tabular-nums text-ink">{count}</span>}
    </label>
  )
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
      <LoaderCircle className="size-5 animate-spin" />
      {label}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="mx-auto my-10 max-w-md rounded-lg border border-danger/30 bg-danger/5 px-6 py-8 text-center">
      <AlertTriangle className="mx-auto mb-3 size-7 text-danger" />
      <p className="mb-4 text-sm text-ink">{message}</p>
      {onRetry && <button className="btn-dark" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto my-10 max-w-md rounded-lg border border-sand-300 bg-sand-50 px-6 py-10 text-center">
      <SearchX className="mx-auto mb-3 size-7 text-muted" />
      <p className="mb-2 font-semibold text-navy">{title}</p>
      {children && <div className="text-sm text-muted">{children}</div>}
    </div>
  )
}

function pageList(page: number, count: number): (number | '…')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const set = new Set([1, count, page - 1, page, page + 1])
  if (page <= 3) [2, 3, 4, 5].forEach((n) => set.add(n))
  if (page >= count - 2) [count - 4, count - 3, count - 2, count - 1].forEach((n) => set.add(n))
  const sorted = [...set].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b)
  const out: (number | '…')[] = []
  sorted.forEach((n, i) => {
    if (i && n - sorted[i - 1] > 1) out.push('…')
    out.push(n)
  })
  return out
}

export function Pagination({ page, pageCount, onPage }: { page: number; pageCount: number; onPage: (p: number) => void }) {
  if (pageCount <= 1) return null
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1 text-sm">
      <button aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)} className="rounded-full p-2 text-navy hover:bg-sand-50 disabled:text-sand-300">
        <ChevronLeft className="size-5" />
      </button>
      {pageList(page, pageCount).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="px-2 text-muted">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPage(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`size-9 rounded-full tabular-nums transition-colors ${p === page ? 'bg-deep font-semibold text-white' : 'text-ink hover:bg-sand-50'}`}
          >
            {String(p).padStart(2, '0')}
          </button>
        ),
      )}
      <button aria-label="Next page" disabled={page >= pageCount} onClick={() => onPage(page + 1)} className="rounded-full p-2 text-navy hover:bg-sand-50 disabled:text-sand-300">
        <ChevronRight className="size-5" />
      </button>
    </nav>
  )
}

export function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      // Clipboard API blocked (e.g. inside an iframe without permission): select the text instead.
      const input = document.getElementById(`copy-${label}`) as HTMLInputElement | null
      input?.select()
      document.execCommand?.('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <div className="flex items-center gap-2 rounded-md border border-sand-300 px-3 py-2.5 focus-within:border-cite">
      <input id={`copy-${label}`} readOnly value={value} aria-label={label} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 truncate bg-transparent text-sm text-ink outline-none" />
      <button type="button" onClick={copy} aria-label={`Copy ${label}`} className="flex shrink-0 items-center gap-1 rounded px-1.5 py-1 text-xs font-medium text-cite hover:bg-sky-50">
        {copied ? <><Check className="size-4" /> Copied</> : <Copy className="size-4" />}
      </button>
      <span aria-live="polite" className="sr-only">{copied ? 'Copied to clipboard' : ''}</span>
    </div>
  )
}

