// Calls Decisions flows exposed as API Services (Flow > Service Settings > API Service, JSON).
//
//   POST {VITE_DEC_PORTAL_BASE}/restapi/<flow path>
//   Authorization: Bearer <JWT>                 (the JWT from /REST/AccountService/GetJWT)
//   body: { "outputtype": "JSON", <flow input name>: <value>, ... }
//
// Decisions answers with the outputs grouped under the end step the flow finished on,
// e.g. { "Done": { "CaseLibraryResponse": { ... } } }.
import { clearAuthToken, getAuthToken, redirectToLogin } from '../Auth'

export class ServiceError extends Error {}

const PORTAL_BASE = (import.meta.env.VITE_DEC_PORTAL_BASE ?? '/Primary').replace(/\/$/, '')

/** Local development only: a Decisions named session (sent as "Session", never as Bearer). */
const FORCED_SESSION: string | undefined = import.meta.env.VITE_DEC_FORCE_SESSION_ID || undefined

export function authHeaders(): Record<string, string> {
  const token = getAuthToken()
  if (token) return { Authorization: `Bearer ${token}` }
  if (FORCED_SESSION) return { Authorization: `Session ${FORCED_SESSION}` }
  return {}
}

/** Decisions error body: { "Title": "500", "Description": "...", "Status": 500 } */
function errorText(body: unknown): string | undefined {
  if (body && typeof body === 'object' && 'Description' in body) return String((body as { Description: unknown }).Description)
  return undefined
}

/** Decisions reports an expired/invalid JWT as HTTP 500 with this text, not as 401. */
const isAuthFailure = (status: number, detail = '') =>
  status === 401 || status === 403 || /could not validate jwt|securityexception|session.*(expired|invalid)/i.test(detail)

const RETRY_KEY = 'oa-auth-retry'

/**
 * The stored token was rejected. First time: drop it and reload, so the login check fetches a
 * fresh JWT from the Decisions session. If that fails again, send the user to the login page.
 */
function handleAuthFailure(): never {
  clearAuthToken()
  let retried = false
  try {
    retried = sessionStorage.getItem(RETRY_KEY) === '1'
    if (retried) sessionStorage.removeItem(RETRY_KEY)
    else sessionStorage.setItem(RETRY_KEY, '1')
  } catch {
    retried = true // no storage: avoid a reload loop
  }
  if (retried) redirectToLogin()
  else window.location.reload()
  throw new ServiceError('Your session has expired. Signing you in again…')
}

/**
 * Runs a flow and returns the outputs of the end step it finished on, keyed by end step name
 * (e.g. { Done: { ... } }). Session problems send the user back to the Decisions login.
 */
export async function runFlow(path: string, inputs: Record<string, unknown>): Promise<Record<string, unknown>> {
  let res: Response
  try {
    res = await fetch(`${PORTAL_BASE}/restapi/${path.replace(/^\//, '')}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ outputtype: 'JSON', ...inputs }),
    })
  } catch {
    throw new ServiceError('The Online Archive could not be reached. Check your connection and try again.')
  }

  const text = await res.text()
  let body: unknown
  try {
    body = text ? JSON.parse(text) : undefined
  } catch {
    body = undefined
  }

  if (!res.ok && isAuthFailure(res.status, errorText(body) ?? text)) handleAuthFailure()
  try {
    if (res.ok) sessionStorage.removeItem(RETRY_KEY)
  } catch {
    /* storage unavailable */
  }

  if (!res.ok) {
    console.error(`Flow ${path} failed (HTTP ${res.status})`, errorText(body) ?? text.slice(0, 500))
    throw new ServiceError('The archive service is not responding. Please try again in a moment.')
  }
  if (!body || typeof body !== 'object') {
    console.error(`Flow ${path} returned a non-JSON response`, text.slice(0, 500))
    throw new ServiceError('The archive service returned an unexpected response.')
  }
  return body as Record<string, unknown>
}
