import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import {
  BookMarked, Building2, ChevronDown, ChevronRight, CircleHelp, CreditCard, History, House, Lock, LogOut, Menu, Search, Sheet,
  ShieldCheck, SlidersHorizontal, Sparkles, UserRound, Users, Workflow, X, type LucideIcon,
} from 'lucide-react'
import { MOCK_MODE, type Role } from '../../stores/demoStore'
import { useAccess } from '../../lib/access'
import { useSessionUser, type SessionUser } from '../../stores/sessionStore'
import { clearAuthToken, redirectToLogin } from '../../Auth'
import logoWhite from '../../assets/brand/bbbnp-logo-white.png'

/** BBB National Programs logo (white, for the navy header). Source: case-report.bbbnp.org. */
export function Logo({ className = 'h-9' }: { className?: string }) {
  return <img src={logoWhite} alt="BBB National Programs" width={900} height={267} draggable={false} className={`w-auto select-none ${className}`} />
}

// TODO(Decisions): portal list from the user's entitlements.
const PORTALS = [
  { name: 'National Partner Portal', href: 'https://bbbprograms.org/' },
  { name: 'NAD Challenges', href: 'https://bbbprograms.org/programs/all-programs/national-advertising-division' },
]

function useClickOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && close()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])
  return ref
}

interface SettingsLink {
  to: string
  label: string
  icon: LucideIcon
}

/** Account menu links, grouped and filtered by the user's roles (BRD 6.2). */
function useSettingsGroups(): { title: string; links: SettingsLink[] }[] {
  const { isOrgAdmin, isBBBNPAdmin } = useAccess()
  return [
    {
      title: 'My account',
      links: [
        { to: '/account/profile', label: 'My Profile', icon: UserRound },
        { to: '/account/preferences', label: 'Preferences', icon: SlidersHorizontal },
      ],
    },
    {
      title: 'Organization',
      links: isOrgAdmin
        ? [
            { to: '/account/company', label: 'Company Info', icon: Building2 },
            { to: '/account/users', label: 'Manage Users', icon: Users },
            { to: '/account/activity', label: 'Activity Log', icon: History },
            { to: '/account/billing', label: 'Subscription & Billing', icon: CreditCard },
          ]
        : [],
    },
    {
      title: 'BBB National Programs',
      links: isBBBNPAdmin ? [{ to: '/admin', label: 'BBBNP Admin', icon: ShieldCheck }] : [],
    },
  ].filter((g) => g.links.length)
}

/** Highest-level role to show as a badge. */
function primaryRole(roles: Role[]): string {
  if (roles.includes('BBBNP Admin')) return 'BBBNP Admin'
  if (roles.includes('Org Admin')) return 'Org Admin'
  if (roles.includes('Licensed User')) return 'Licensed User'
  return roles[0] ?? 'No role'
}

function AccountMenu({ user, onClose }: { user: SessionUser | null; onClose: () => void }) {
  const groups = useSettingsGroups()
  const { plan, isPremium, roles } = useAccess()
  const { pathname } = useLocation()
  return (
    <div role="menu" aria-label="Account" className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-b-2xl rounded-tl-2xl bg-white shadow-2xl ring-1 ring-navy/10 animate-fade-in">
      {/* Identity card - navy so it reads as a continuation of the account button */}
      <div className="relative overflow-hidden bg-navy px-5 pb-5 pt-5 text-white">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-sky/10" />
        <div aria-hidden className="pointer-events-none absolute -bottom-16 right-8 size-28 rounded-full bg-premium/10" />
        <div className="relative flex items-center gap-3.5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky to-premium text-base font-semibold text-navy ring-2 ring-white/20">
            {user?.initials ?? '—'}
          </span>
          <div className="min-w-0">
            <div className="truncate text-[15px] font-semibold">{user ? `${user.firstName} ${user.lastName}`.trim() : 'Signed in'}</div>
            {user?.email && <div className="truncate text-xs text-white/65">{user.email}</div>}
            {user?.organization && <div className="truncate text-xs text-white/65">{user.organization}</div>}
          </div>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-1.5">
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${isPremium ? 'bg-premium text-navy' : 'bg-white/15 text-white'}`}>
            {isPremium && <Sparkles className="size-3" />} {plan} plan
          </span>
          <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white">{primaryRole(roles)}</span>
        </div>
      </div>

      <div className="max-h-[60vh] overflow-y-auto px-2 py-2">
        {groups.map((g) => (
          <div key={g.title} className="py-1.5">
            <div className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted">{g.title}</div>
            {g.links.map(({ to, label, icon: Icon }) => {
              const active = pathname === to || pathname.startsWith(`${to}/`)
              return (
                <Link
                  key={to}
                  role="menuitem"
                  to={to}
                  onClick={onClose}
                  aria-current={active ? 'page' : undefined}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] transition-colors ${active ? 'bg-sky-50 font-semibold text-navy' : 'text-ink hover:bg-sand-50 hover:text-navy'}`}
                >
                  <span className={`flex size-7 items-center justify-center rounded-md transition-colors ${active ? 'bg-sky text-navy' : 'bg-sand-50 text-navy/70 group-hover:bg-sand group-hover:text-navy'}`}>
                    <Icon className="size-4" />
                  </span>
                  <span className="flex-1">{label}</span>
                  <ChevronRight className="size-3.5 text-muted opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              )
            })}
          </div>
        ))}
      </div>

      <div className="border-t border-sand px-2 py-2">
        <button role="menuitem" onClick={logOut} className="group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13.5px] font-semibold text-navy transition-colors hover:bg-danger/5 hover:text-danger">
          <span className="flex size-7 items-center justify-center rounded-md bg-sand-50 transition-colors group-hover:bg-danger/10">
            <LogOut className="size-4" />
          </span>
          Log Out
        </button>
      </div>
    </div>
  )
}

function logOut() {
  if (MOCK_MODE) {
    window.location.hash = '#/library'
    return
  }
  clearAuthToken()
  redirectToLogin()
}

function PremiumLink({ to, icon, children }: { to: string; icon: ReactNode; children: ReactNode }) {
  const locked = !useAccess().isPremium
  return (
    <NavLink
      to={locked ? '/upgrade' : to}
      title={locked ? 'Premium feature - upgrade to unlock' : undefined}
      className={({ isActive }) =>
        `flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-2.5 py-1.5 text-base font-light transition-colors min-[1400px]:px-3 min-[1400px]:text-xl ${isActive ? 'bg-white/10 text-white' : 'text-white/90 hover:bg-white/5 hover:text-white'}`
      }
    >
      {locked ? <Lock className="size-4 shrink-0 text-premium" /> : icon}
      {children}
    </NavLink>
  )
}

export default function Header() {
  const user = useSessionUser()
  const settingsGroups = useSettingsGroups()
  const { canViewMonthlyReports } = useAccess()
  const [portalOpen, setPortalOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const portalRef = useClickOutside(portalOpen, () => setPortalOpen(false))
  const userRef = useClickOutside(userOpen, () => setUserOpen(false))
  const location = useLocation()

  // Close menus on navigation.
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setPortalOpen(false)
    setUserOpen(false)
    setMobileOpen(false)
  }

  const iconBtn = (active: boolean) =>
    `flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors ${active ? 'bg-sand text-navy' : 'text-white hover:bg-white/10'}`

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      {/* ---------- Desktop ---------- */}
      {/* 1024-1279px: compact (no "PREMIUM:" / "Current Portal:" labels, icon-only Help); 1280px+: labels; 1400px+: wide logo + large nav text. */}
      <div className="mx-auto hidden max-w-[1440px] items-stretch gap-2 px-6 py-4 lg:flex">
        <Link to="/library" aria-label="BBB National Programs - Case Library home" className="flex h-14 w-40 shrink-0 items-center justify-center rounded-[18px] bg-navy px-5 min-[1400px]:w-64 min-[1400px]:px-6">
          <Logo className="h-8 min-[1400px]:h-10" />
        </Link>
        <NavLink to="/library" aria-label="Case Library (home)" className={({ isActive }) => `flex h-14 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${isActive ? 'bg-sand text-navy' : 'bg-sand/60 text-navy hover:bg-sand'}`}>
          <House className="size-5" />
        </NavLink>
        <nav aria-label="Main" className="flex h-14 min-w-0 flex-1 items-center gap-1 rounded-[18px] bg-navy px-2">
          <NavLink to="/search" aria-label="Keyword Search" className={({ isActive }) => iconBtn(isActive || location.pathname.startsWith('/search'))}>
            <Search className="size-5" />
          </NavLink>
          <NavLink to="/bookmarks" aria-label="Bookmarks" className={({ isActive }) => iconBtn(isActive)}>
            <BookMarked className="size-5" />
          </NavLink>
          <span className="mx-1.5 h-7 w-px shrink-0 bg-premium/60 xl:mx-2" aria-hidden />
          <span className="mr-1 hidden shrink-0 text-xs font-medium tracking-wide text-premium xl:inline">PREMIUM:</span>
          <PremiumLink to="/ai-search" icon={<Workflow className="size-5 shrink-0 text-premium" />}>AI Search</PremiumLink>
          <PremiumLink to="/case-data" icon={<Sheet className="size-5 shrink-0 text-premium" />}>Case Data</PremiumLink>
        </nav>
        <div className="flex h-14 shrink-0 items-center rounded-[18px] bg-sand">
          <div ref={portalRef} className="relative">
            <button
              onClick={() => setPortalOpen((o) => !o)}
              aria-expanded={portalOpen}
              aria-haspopup="menu"
              aria-label="Current portal: Online Archive. Switch portal"
              className="flex h-14 items-center gap-1.5 whitespace-nowrap px-3.5 text-[13px] text-ink xl:px-5"
            >
              <span className="hidden xl:inline">Current Portal:</span>
              <strong className="text-sm font-semibold text-navy">Online Archive</strong>
              <ChevronDown className={`size-4 shrink-0 transition-transform ${portalOpen ? 'rotate-180' : ''}`} />
            </button>
            {portalOpen && (
              <div role="menu" className="absolute left-0 top-[58px] z-50 w-72 overflow-hidden rounded-md bg-white shadow-xl ring-1 ring-black/5 animate-fade-in">
                <div className="bg-navy px-4 py-2 text-xs text-white">Switch To:</div>
                {PORTALS.map((p) => (
                  <a key={p.name} role="menuitem" href={p.href} target="_blank" rel="noreferrer" className="block border-b border-sand-50 px-4 py-3 text-sm font-semibold text-navy last:border-0 hover:bg-sand-50 hover:underline">
                    {p.name}
                  </a>
                ))}
              </div>
            )}
          </div>
          <NavLink to="/help" aria-label="Help" title="Help" className="flex h-14 items-center gap-1.5 px-3 text-[13px] text-ink hover:text-navy xl:px-4">
            <CircleHelp className="size-5 shrink-0" /> <span className="hidden xl:inline">Help</span>
          </NavLink>
          <div ref={userRef} className="relative h-full">
            <button
              onClick={() => setUserOpen((o) => !o)}
              aria-expanded={userOpen}
              aria-haspopup="menu"
              aria-label={`Account menu for ${user ? `${user.firstName} ${user.lastName}` : 'current user'}`}
              className={`flex h-14 items-center gap-2 rounded-[18px] bg-navy pl-2.5 pr-4 text-sm text-white transition-[border-radius] ${userOpen ? 'rounded-b-none' : ''}`}
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-sky to-premium text-[13px] font-semibold text-navy">
                {user?.initials ?? '—'}
              </span>
              <ChevronDown className={`size-4 transition-transform ${userOpen ? 'rotate-180' : ''}`} />
            </button>
            {userOpen && <AccountMenu user={user} onClose={() => setUserOpen(false)} />}
          </div>
        </div>
      </div>

      {/* ---------- Mobile / tablet ---------- */}
      <div className="flex items-center gap-2 px-4 py-3 lg:hidden">
        <Link to="/library" aria-label="BBB National Programs - Case Library home" className="flex h-12 items-center rounded-2xl bg-navy px-4">
          <Logo className="h-8" />
        </Link>
        <span className="ml-1 hidden truncate text-sm font-semibold text-navy min-[400px]:inline">Online Archive</span>
        <div className="ml-auto flex items-center gap-1">
          <NavLink to="/search" aria-label="Keyword Search" className="flex size-11 items-center justify-center rounded-xl text-navy hover:bg-sand-50">
            <Search className="size-5" />
          </NavLink>
          <button onClick={() => setMobileOpen((o) => !o)} aria-expanded={mobileOpen} aria-controls="mobile-menu" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} className="flex size-11 items-center justify-center rounded-xl bg-navy text-white">
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav id="mobile-menu" aria-label="Main" className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-sand bg-white px-4 pb-6 pt-2 shadow-lg animate-fade-in lg:hidden">
          {[
            { to: '/library', label: 'Case Library', icon: <House className="size-5" /> },
            { to: '/search', label: 'Keyword Search', icon: <Search className="size-5" /> },
            { to: '/bookmarks', label: 'Bookmarks', icon: <BookMarked className="size-5" /> },
            ...(canViewMonthlyReports ? [{ to: '/monthly-reports', label: 'Monthly Case Reports', icon: <Sheet className="size-5" /> }] : []),
            { to: '/ai-search', label: 'AI Search (Premium)', icon: <Workflow className="size-5" /> },
            { to: '/case-data', label: 'Case Data (Premium)', icon: <Sheet className="size-5" /> },
            { to: '/help', label: 'Help', icon: <CircleHelp className="size-5" /> },
          ].map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] ${isActive ? 'bg-sand font-semibold text-navy' : 'text-ink hover:bg-sand-50'}`}>
              {l.icon}
              {l.label}
            </NavLink>
          ))}
          <div className="mt-3 border-t border-sand pt-3">
            {user && (
              <div className="mb-2 flex items-center gap-3 rounded-xl bg-navy px-3 py-3 text-white">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky to-premium text-sm font-semibold text-navy">{user.initials}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{`${user.firstName} ${user.lastName}`.trim()}</span>
                  <span className="block truncate text-xs text-white/65">{user.email}</span>
                </span>
              </div>
            )}
            {settingsGroups.map((g) => (
              <div key={g.title}>
                <div className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted">{g.title}</div>
                {g.links.map(({ to, label, icon: Icon }) => (
                  <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-sky-50 font-semibold text-navy' : 'text-ink hover:bg-sand-50'}`}>
                    <Icon className="size-4 text-navy/70" /> {label}
                  </NavLink>
                ))}
              </div>
            ))}
            <div className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-muted">Switch portal</div>
            {PORTALS.map((p) => (
              <a key={p.name} href={p.href} target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-sand-50">{p.name}</a>
            ))}
            <button onClick={logOut} className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-navy hover:bg-danger/5 hover:text-danger"><LogOut className="size-4" /> Log Out</button>
          </div>
        </nav>
      )}
    </header>
  )
}
