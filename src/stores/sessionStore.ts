import { useEffect } from 'react'
import { useUserInfoStore } from '../api/userInfoStore'
import { MOCK_MODE, useDemoStore } from './demoStore'
import { USER_TYPES, matchUserType } from '../lib/access'

export interface SessionUser {
  firstName: string
  lastName: string
  email: string
  initials: string
  organization: string
}

/** Sample person for the user type picked in Demo controls (Org Admin for custom role mixes). */
function sampleUser(type = USER_TYPES[2]): SessionUser {
  const p = type.person
  return { ...p, initials: (p.firstName[0] + p.lastName[0]).toUpperCase() }
}

/** Current user. In mock mode a sample user; otherwise Decisions' GetCurrentAccount. */
export function useSessionUser(): SessionUser | null {
  const { user, loadUser } = useUserInfoStore()
  const roles = useDemoStore((s) => s.roles)
  useEffect(() => {
    if (!MOCK_MODE) loadUser()
  }, [loadUser])

  if (MOCK_MODE) return sampleUser(matchUserType(roles))
  if (!user) return null
  const first = user.FirstName ?? user.DisplayName?.split(' ')[0] ?? user.EmailAddress.split('@')[0]
  const last = user.LastName ?? user.DisplayName?.split(' ').slice(1).join(' ') ?? ''
  return {
    firstName: first,
    lastName: last,
    email: user.EmailAddress,
    initials: ((first[0] ?? '') + (last[0] ?? '')).toUpperCase() || user.EmailAddress[0].toUpperCase(),
    // TODO(Decisions): organisation name from the "Get My Organization" flow.
    organization: '',
  }
}
