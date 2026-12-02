import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Header from './Header'
import Footer from './Footer'
import DemoControls from './DemoControls'
import BackToTop from './BackToTop'
import ModalHost from '../modals/ModalHost'
import { AccessRestricted, AccountDeactivated, BillingBanner } from '../access/AccessGates'
import { DEMO_TOOLS_ENABLED } from '../../stores/demoStore'
import { useAccess } from '../../lib/access'

/** Scroll to the top on page change (not on query-string changes like paging within a list). */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

export default function AppLayout() {
  const { isRestricted, deactivated } = useAccess()
  const { pathname } = useLocation()
  // While access is restricted, only account settings and help stay usable (so admins can pay).
  const blocked = isRestricted && !pathname.startsWith('/account') && !pathname.startsWith('/help')
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded focus:bg-navy focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <ScrollToTop />
      <Header />
      <BillingBanner />
      <main id="main" className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6">
        {blocked ? <AccessRestricted /> : <Outlet />}
      </main>
      <Footer />
      <ModalHost />
      <BackToTop />
      {deactivated && <AccountDeactivated />}
      {DEMO_TOOLS_ENABLED && <DemoControls />}
    </div>
  )
}
