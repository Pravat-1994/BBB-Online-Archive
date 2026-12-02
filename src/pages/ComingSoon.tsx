import { useEffect } from 'react'
import { Link } from 'react-router'
import { ChevronRight, Construction, Lock } from 'lucide-react'

/** Placeholder for screens scheduled in later sprints, so navigation never dead-ends. */
export default function ComingSoon({ title, phase, premium }: { title: string; phase: string; premium?: boolean }) {
  useEffect(() => {
    document.title = `${title} · BBB Online Archive`
  }, [title])
  return (
    <div className="pt-10">
      <h1 className="page-title mb-8">{title}</h1>
      <div className="mx-auto max-w-lg rounded-2xl bg-sand-50 px-8 py-10 text-center ring-1 ring-sand">
        {premium ? <Lock className="mx-auto mb-3 size-8 text-cite" /> : <Construction className="mx-auto mb-3 size-8 text-cite" />}
        <p className="mb-1 font-semibold text-navy">{premium ? 'This is a Premium feature' : 'Coming in a later sprint'}</p>
        <p className="mb-6 text-sm text-muted">{phase}</p>
        <Link to="/library" className="btn-dark">Back to Case Library <ChevronRight className="size-4" /></Link>
      </div>
    </div>
  )
}
