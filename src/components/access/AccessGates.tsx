import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import { AlertTriangle, ChevronRight, CreditCard, Lock, PowerOff } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { useAccess } from '../../lib/access'
import type { Role } from '../../stores/demoStore'

const SUPPORT_EMAIL = 'oa@bbbnp.org'

/** Shows the page only to users holding `role`; everyone else gets an "access denied" page (BRD 6.2). */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const access = useAccess()
  const allowed = role === 'Monthly Reports' ? access.canViewMonthlyReports : access.has(role)
  return allowed ? <>{children}</> : <AccessDenied role={role} />
}

function AccessDenied({ role }: { role: Role }) {
  useEffect(() => {
    document.title = 'Access denied · BBB Online Archive'
  }, [])
  const who = role === 'BBBNP Admin' ? 'BBB National Programs staff' : 'your Organization Admin'
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center md:py-24">
      <Lock className="mx-auto mb-4 size-8 text-cite" />
      <h1 className="text-3xl font-light text-navy">You don't have access to this page</h1>
      <p className="mt-4 text-[15px] text-muted">
        This page needs the <strong className="font-semibold text-navy">{role}</strong> role. If you need it, ask {who}.
      </p>
      <Link to="/library" className="btn-dark mt-8">Back to Case Library <ChevronRight className="size-4" /></Link>
    </div>
  )
}

/** Banner across the top when the organisation has an unpaid invoice. */
export function BillingBanner() {
  const { billing, isOrgAdmin, isRestricted } = useAccess()
  if (isRestricted) {
    return (
      <div role="alert" className="mb-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-[#62232a] px-4 py-3 text-center text-[15px] font-medium text-[#f3d9f7]">
        <AlertTriangle className="size-4 shrink-0" /> Access Restricted Until Payment Received
      </div>
    )
  }
  // Only Org Admins can act on an open invoice, so only they see the reminder.
  if (billing === 'open-invoice' && isOrgAdmin) {
    return (
      <div role="status" className="mx-auto mb-2 flex max-w-[1440px] flex-wrap items-center gap-x-3 gap-y-1 bg-hl/60 px-4 py-2.5 text-sm text-ink ring-1 ring-hl sm:rounded-lg sm:px-6 lg:mx-6 xl:mx-auto">
        <CreditCard className="size-4 shrink-0 text-navy" />
        <span className="flex-1">Your organization has an open invoice. Access will be restricted if it isn't paid by the due date.</span>
        <Link to="/account/billing" className="font-semibold text-navy underline underline-offset-2">Pay invoice</Link>
      </div>
    )
  }
  return null
}

/** Replaces page content while access is restricted (account settings and help stay open). */
export function AccessRestricted() {
  const { isOrgAdmin } = useAccess()
  useEffect(() => {
    document.title = 'Access restricted · BBB Online Archive'
  }, [])
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center md:py-20">
      <AlertTriangle className="mx-auto mb-4 size-8 text-danger" />
      <h1 className="text-3xl font-light text-navy">Access Restricted Until Payment Received</h1>
      <p className="mt-4 text-[15px] text-muted">
        {isOrgAdmin
          ? 'Your organization has an unpaid invoice. Pay it to restore access to the Online Archive for everyone in your organization.'
          : 'Your organization has an unpaid invoice. Please contact your Organization Admin to restore access.'}
      </p>
      {isOrgAdmin && (
        <Link to="/account/billing" className="btn-dark mt-8">Go to Subscription &amp; Billing <ChevronRight className="size-4" /></Link>
      )}
    </div>
  )
}

/** Non-dismissible notice when the signed-in user's account has been deactivated. */
export function AccountDeactivated() {
  return (
    <Modal title="Your Account Has Been Deactivated" icon={<PowerOff className="size-7 shrink-0 text-danger" />} size="sm" dismissible={false} onClose={() => {}}>
      <p className="text-sm leading-relaxed text-navy">
        If you believe this is a mistake, contact your Organization Admin or BBB National Programs support at{' '}
        <a className="font-semibold text-cite underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </Modal>
  )
}
