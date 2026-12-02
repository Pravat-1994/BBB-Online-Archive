import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

interface ModalProps {
  title: ReactNode
  onClose: () => void
  children: ReactNode
  icon?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  footer?: ReactNode
  /** false = no close button, Esc or overlay click (e.g. account deactivated). */
  dismissible?: boolean
}

const SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' }

/** Accessible dialog: Esc / overlay closes, focus moves in and is trapped, then restored. */
export function Modal({ title, onClose, children, icon, size = 'md', footer, dismissible = true }: ModalProps) {
  const titleId = useId()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const el = panel.current
    const focusables = () =>
      Array.from(el?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])') ?? [])
    ;(focusables().find((f) => f.dataset.autofocus !== undefined) ?? focusables()[1] ?? focusables()[0] ?? el)?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissible) onClose()
      if (e.key === 'Tab') {
        const f = focusables()
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [onClose, dismissible])

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 p-0 animate-fade-in sm:items-center sm:p-4" onMouseDown={(e) => dismissible && e.target === e.currentTarget && onClose()}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative max-h-[90vh] w-full ${SIZES[size]} overflow-y-auto rounded-t-2xl bg-white px-6 pb-6 pt-6 shadow-2xl animate-slide-in sm:rounded-lg sm:px-10 sm:pt-8`}
      >
        {dismissible && (
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded p-1 text-ink hover:bg-sand-50">
            <X className="size-5" />
          </button>
        )}
        <h2 id={titleId} className="mb-5 flex items-center gap-3 pr-8 text-2xl font-medium text-deep">
          {icon}
          {title}
        </h2>
        {children}
        {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
