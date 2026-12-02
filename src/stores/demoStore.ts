import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { safeJSONStorage } from './safeStorage'

// Review-only switches for the "Demo controls" panel (shown when VITE_DEMO_TOOLS=true).
// In a real session these values come from Decisions (subscription, roles, billing,
// account status) - see src/lib/access.ts, the only place screens read them from.

export type Plan = 'Standard' | 'Premium'
/** BRD 6.2 role matrix. A user can hold several roles at once. */
export type Role = 'Licensed User' | 'Org Admin' | 'Monthly Reports' | 'BBBNP Admin'
export type DataState = 'normal' | 'slow' | 'empty' | 'error'
/** paid = all good; open-invoice = unpaid invoice (warning only); restricted = access blocked until paid. */
export type BillingState = 'paid' | 'open-invoice' | 'restricted'

export const ALL_ROLES: Role[] = ['Licensed User', 'Org Admin', 'Monthly Reports', 'BBBNP Admin']

export interface DemoValues {
  plan: Plan
  roles: Role[]
  billingState: BillingState
  dataState: DataState
  deactivated: boolean
}

interface DemoState extends DemoValues {
  set: (patch: Partial<DemoValues>) => void
  toggleRole: (role: Role) => void
  reset: () => void
}

const DEFAULTS: DemoValues = {
  plan: 'Premium',
  roles: ['Licensed User', 'Org Admin', 'Monthly Reports'],
  billingState: 'paid',
  dataState: 'normal',
  deactivated: false,
}

export const useDemoStore = create<DemoState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      set: (patch) => set(patch),
      toggleRole: (role) =>
        set((s) => ({
          roles: s.roles.includes(role) ? s.roles.filter((r) => r !== role) : ALL_ROLES.filter((r) => r === role || s.roles.includes(r)),
        })),
      reset: () => set(DEFAULTS),
    }),
    {
      name: 'oa-demo-controls',
      storage: safeJSONStorage,
      version: 2,
      // v1 had a single `role` and different billing values - start fresh.
      migrate: () => DEFAULTS,
    },
  ),
)

export const DEMO_TOOLS_ENABLED = import.meta.env.VITE_DEMO_TOOLS === 'true'
export const MOCK_MODE = import.meta.env.VITE_MOCK === 'true'
