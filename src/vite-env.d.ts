/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEC_PORTAL_BASE: string
  readonly VITE_DEC_PROJECT_API_BASE_URL: string
  readonly VITE_DEC_PORTAL_FOR_PROXY?: string
  readonly VITE_DEC_FORCE_SESSION_ID?: string
  /** Local dev only (.env.localdevelopment.local): Decisions login exchanged for a JWT. */
  readonly VITE_DEC_USERID?: string
  readonly VITE_DEC_PASSWORD?: string
  /** "true" = sample data, no Decisions login (npm run mock). */
  readonly VITE_MOCK?: string
  /** "true" = show the Demo controls panel. */
  readonly VITE_DEMO_TOOLS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
