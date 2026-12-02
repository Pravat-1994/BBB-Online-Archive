import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

/** Floating "back to top" button once the reader is well down a long list or case. */
export default function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 900)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!show) return null
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="no-print fixed bottom-5 right-5 z-40 flex size-11 items-center justify-center rounded-full bg-navy text-white shadow-lg ring-2 ring-white animate-fade-in hover:bg-navy-700"
    >
      <ArrowUp className="size-5" />
    </button>
  )
}
