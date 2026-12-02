// Runs before the Vite dev server starts (see the "localdev" script in package.json).
// Reminds the developer where `npm run localdev` gets its Decisions sign-in from.
import { loadEnv } from 'vite'

const env = loadEnv('localdevelopment', process.cwd(), '')
const server = env.VITE_DEC_PORTAL_FOR_PROXY || '(VITE_DEC_PORTAL_FOR_PROXY not set in .env.localdevelopment)'
const hasLogin = !!(env.VITE_DEC_USERID && env.VITE_DEC_PASSWORD)

const lines = ['', `Decisions server: ${server}`]
if (hasLogin) {
  lines.push(`Signing in as ${env.VITE_DEC_USERID} (from .env.localdevelopment.local).`)
} else if (env.VITE_DEC_FORCE_SESSION_ID) {
  lines.push('Signing in with the named session VITE_DEC_FORCE_SESSION_ID.')
} else {
  lines.push('No sign-in configured: set VITE_DEC_USERID and VITE_DEC_PASSWORD in .env.localdevelopment.local,')
  lines.push('otherwise you will be sent to the Decisions login page.')
}
lines.push('')
console.log(lines.join('\n'))
