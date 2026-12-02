// Who the current user is allowed to be - the single place screens check plan,
// roles, billing and account status (BRD 6.2 role matrix, 7.x billing rules).
//
// TODO(Decisions): today every value comes from the Demo controls store. Replace the
// body of useAccess() with the signed-in user's roles, organisation plan, payment
// status and account status from a "Get My Access" flow. Screens will not change.
import { useDemoStore, type BillingState, type Plan, type Role } from '../stores/demoStore'

export interface Access {
  plan: Plan
  roles: Role[]
  billing: BillingState
  deactivated: boolean
  has: (role: Role) => boolean
  isPremium: boolean
  isOrgAdmin: boolean
  isBBBNPAdmin: boolean
  /** BRD 5.3: Monthly Case Reports need the Monthly Reports role. */
  canViewMonthlyReports: boolean
  /** Access is blocked until the organisation's invoice is paid. */
  isRestricted: boolean
}

export function useAccess(): Access {
  const plan = useDemoStore((s) => s.plan)
  const roles = useDemoStore((s) => s.roles)
  const billing = useDemoStore((s) => s.billingState)
  const deactivated = useDemoStore((s) => s.deactivated)
  const has = (role: Role) => roles.includes(role)
  return {
    plan,
    roles,
    billing,
    deactivated,
    has,
    isPremium: plan === 'Premium',
    isOrgAdmin: has('Org Admin'),
    isBBBNPAdmin: has('BBBNP Admin'),
    canViewMonthlyReports: has('Monthly Reports') || has('BBBNP Admin'),
    isRestricted: billing === 'restricted' && !has('BBBNP Admin'),
  }
}

/** Ready-made user types for testing (Demo controls). */
export interface UserType {
  id: string
  label: string
  description: string
  roles: Role[]
  person: { firstName: string; lastName: string; email: string; organization: string }
}

export const USER_TYPES: UserType[] = [
  {
    id: 'licensed',
    label: 'Licensed User',
    description: 'Researcher. Search and bookmarks only.',
    roles: ['Licensed User'],
    person: { firstName: 'Sam', lastName: 'Rivera', email: 'sam.rivera@example.com', organization: 'Rivendell Legal LLP' },
  },
  {
    id: 'licensed-reports',
    label: 'Licensed User + Monthly Reports',
    description: 'Researcher who can also open Monthly Case Reports.',
    roles: ['Licensed User', 'Monthly Reports'],
    person: { firstName: 'Priya', lastName: 'Shah', email: 'priya.shah@example.com', organization: 'Rivendell Legal LLP' },
  },
  {
    id: 'org-admin',
    label: 'Org Admin',
    description: 'Manages company info, users, activity and billing.',
    roles: ['Licensed User', 'Org Admin', 'Monthly Reports'],
    person: { firstName: 'Morgan', lastName: 'Carter', email: 'morgan.carter@example.com', organization: 'Rivendell Legal LLP' },
  },
  {
    id: 'bbbnp-admin',
    label: 'BBBNP Admin',
    description: 'BBB National Programs staff. Opens the BBBNP Admin area.',
    roles: ['Licensed User', 'Monthly Reports', 'BBBNP Admin'],
    person: { firstName: 'Alex', lastName: 'Kim', email: 'alex.kim@bbbnp.example', organization: 'BBB National Programs' },
  },
]

/** The preset that exactly matches these roles, if any. */
export function matchUserType(roles: Role[]): UserType | undefined {
  return USER_TYPES.find((t) => t.roles.length === roles.length && t.roles.every((r) => roles.includes(r)))
}
