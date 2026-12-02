import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { Checkbox } from './primitives'

interface Option {
  value: string
  label: string
}

/** Dropdown with checkboxes; selected values show as removable chips (Keyword Search form). */
export default function MultiSelect({ label, options, value, onChange, placeholder = '-- Select --' }: { label: string; options: Option[]; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v

  return (
    <div ref={ref} className="relative">
      <div className="flex min-h-10 w-full items-center rounded-md border border-sand-300 bg-white focus-within:border-cite focus-within:ring-2 focus-within:ring-cite/20">
        <div className="flex flex-1 flex-wrap gap-1.5 px-2 py-1.5">
          {value.length === 0 && <span className="px-1 text-sm text-ink">{placeholder}</span>}
          {value.map((v) => (
            <span key={v} className="chip py-0.5">
              {labelOf(v)}
              <button type="button" aria-label={`Remove ${labelOf(v)}`} onClick={() => onChange(value.filter((x) => x !== v))} className="text-muted hover:text-danger">
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
        <button
          type="button"
          aria-label={`Choose ${label}`}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className="flex h-10 items-center px-3 text-ink"
        >
          <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {open && (
        <div id={listId} role="group" aria-label={label} className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-md bg-white px-4 py-2 shadow-xl ring-1 ring-black/5 animate-fade-in">
          {options.map((o) => (
            <Checkbox key={o.value} label={o.label} checked={value.includes(o.value)} onChange={(on) => onChange(on ? [...value, o.value] : value.filter((x) => x !== o.value))} />
          ))}
        </div>
      )}
    </div>
  )
}
