import { useEffect, useState, type ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { Toaster } from './components/ui/sonner'
import { TooltipProvider } from './components/ui/tooltip'
import { getAuthToken, redirectToLogin, storeAuthToken } from './Auth'
import { MOCK_MODE } from './stores/demoStore'
import { authHeaders } from './services/decisionsApi'
import AppLayout from './components/layout/AppLayout'
import CaseLibrary from './pages/CaseLibrary'
import KeywordSearch from './pages/KeywordSearch'
import SearchResults from './pages/SearchResults'
import CaseDetail from './pages/CaseDetail'
import MonthlyReports from './pages/MonthlyReports'
import Bookmarks from './pages/Bookmarks'
import ComingSoon from './pages/ComingSoon'
import NotFound from './pages/NotFound'
import { RequireRole } from './components/access/AccessGates'

const RETURN_KEY = 'oa-return-hash'

function rememberDeepLink() {
  try {
    if (window.location.hash.length > 2) sessionStorage.setItem(RETURN_KEY, window.location.hash)
  } catch {
    /* storage blocked */
  }
}

function restoreDeepLink() {
  try {
    const hash = sessionStorage.getItem(RETURN_KEY)
    sessionStorage.removeItem(RETURN_KEY)
    if (hash && window.location.hash.length <= 2) window.location.hash = hash
  } catch {
    /* storage blocked */
  }
}

// JWT as Bearer; in 'localdev' a named session from .env.localdevelopment.local is sent as
// "Session <id>" (Decisions rejects a named session sent as Bearer).
function getHeadersTestingEnv(): Record<string, string> {
  return { 'Content-Type': 'application/json', ...authHeaders() }
}

/**
 * Keeps Decisions' own login: exchanges the Decisions session for a JWT, or sends
 * the user to the Decisions login page. Skipped entirely in `npm run mock`.
 * The current hash route is remembered so deep links survive the login round trip.
 */
function AuthGuard({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(MOCK_MODE || !!getAuthToken())

  useEffect(() => {
    if (ready) {
      restoreDeepLink()
      return
    }
    ;(async () => {
      const portalBase = import.meta.env.VITE_DEC_PORTAL_BASE
      const loginUrl = `${portalBase.replace(/\/$/, '')}/REST/AccountService/GetJWT`
      try {
        // localdev: sign in with the user name/password from .env.localdevelopment.local.
        const userId = import.meta.env.VITE_DEC_USERID
        const password = import.meta.env.VITE_DEC_PASSWORD
        const body = userId && password ? { userId, password, outputType: 'JSON' } : { outputType: 'JSON' }
        const res = await fetch(loginUrl, { method: 'POST', headers: getHeadersTestingEnv(), body: JSON.stringify(body) })
        const data = await res.json()
        const token: string | undefined = data.GetJWTResult
        if (token) {
          storeAuthToken(token)
          setReady(true)
        } else {
          rememberDeepLink()
          redirectToLogin()
        }
      } catch (error: unknown) {
        console.error('Error fetching JWT:', error)
        rememberDeepLink()
        redirectToLogin()
      }
    })()
  }, [ready])

  if (!ready) return null
  return <>{children}</>
}

const App = () => (
  <TooltipProvider>
    <Toaster position="bottom-right" richColors closeButton />
    <HashRouter>
      <Routes>
        {/* Public pages: no Decisions login required (built in the sign-up sprint). */}
        <Route path="/plans" element={<ComingSoon title="Plans & Pricing" phase="Public sign-up pages are scheduled for phase 5." />} />
        <Route path="/signup/*" element={<ComingSoon title="Subscribe" phase="The 5-step subscribe flow is scheduled for phase 5." />} />
        <Route path="/invite/*" element={<ComingSoon title="Accept Invitation" phase="Invitation acceptance is scheduled for phase 5." />} />

        <Route element={<AuthGuard><AppLayout /></AuthGuard>}>
          <Route index element={<Navigate to="/library" replace />} />
          <Route path="library" element={<CaseLibrary />} />
          <Route path="search" element={<KeywordSearch />} />
          <Route path="search/results" element={<SearchResults />} />
          <Route path="cases/:id" element={<CaseDetail />} />
          <Route path="monthly-reports" element={<RequireRole role="Monthly Reports"><MonthlyReports /></RequireRole>} />
          <Route path="bookmarks" element={<Bookmarks />} />
          <Route path="ai-search/*" element={<ComingSoon title="AI Search" phase="AI Search and the Research Assistant are scheduled for phase 2." premium />} />
          <Route path="case-data/*" element={<ComingSoon title="Case Data" phase="Case Data snapshot and trend charts are scheduled for phase 2." premium />} />
          <Route path="upgrade" element={<ComingSoon title="Upgrade to Premium" phase="AI Search and Case Data are included with a Premium subscription. Plan changes arrive in phase 3." premium />} />
          <Route path="help" element={<ComingSoon title="Help" phase="Help content is scheduled for phase 3." />} />
          {/* Organisation settings: Org Admin only (BRD 6.2). Screens arrive in phase 3. */}
          {([['company', 'Company Info'], ['users', 'Manage Users'], ['activity', 'Activity Log'], ['billing', 'Subscription & Billing']] as const).map(([path, title]) => (
            <Route key={path} path={`account/${path}`} element={<RequireRole role="Org Admin"><ComingSoon title={title} phase="Organization settings are scheduled for phase 3." /></RequireRole>} />
          ))}
          <Route path="account/*" element={<ComingSoon title="Account Settings" phase="Profile, preferences, company, users, activity and billing are scheduled for phase 3." />} />
          <Route path="admin/*" element={<RequireRole role="BBBNP Admin"><ComingSoon title="BBBNP Admin" phase="BBBNP Admin screens are scheduled for phase 4." /></RequireRole>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  </TooltipProvider>
)

export default App
