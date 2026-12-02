# Project notes – BBBNP Online Archive front end

Living notes for the team. Newest sprint first.

## Sprint 1 – Case Library (2026-11-30)

**Scope delivered** (end-user screens around the Case Library):

- App shell matching the P3 mockups and the POC branding: navy/sand pill header, Premium links,
  portal switcher, account menu (role-aware), footer, mobile menu, skip link.
- **Case Library** – program/case type/advertiser/challenger/product/issue/industry/date filters with
  live counts, sort (newest, oldest, most popular, title), compact/expanded view, 10/25/50 per page, paging.
- **Keyword Search** form + **Search Results** – boolean operators, relevance score (1–100),
  highlighted excerpts, Case Details / Highlights / Key Takeaways tabs, Save / Modify / New search.
- **Case Detail** – header with prev/next through the last result list, table of contents with
  scroll-spy, footnotes, Press Release, Abstract, Related Cases (filterable), Download PDF.
- **Monthly Case Reports**, **Bookmarks** (folders + saved searches).
- Pop-ups: Share link, Copy citation, Add to bookmarks (with new folder), Save search, Search tips,
  Alert, Rename/Delete folder.
- Demo controls (plan / role / billing / data state).

**UX beyond the POC**

- Active-filter chips above results (remove one, or Clear all).
- Quick search box on the Case Library; press **/** to jump to search.
- Recent searches on the Keyword Search page.
- Whole result card is clickable; text selection still works.
- Skeleton loading cards; previous results stay visible (dimmed) while refreshing.
- Desktop filter sidebar is sticky; mobile/tablet filters open in a bottom sheet with a live
  "Show N cases" button.
- Sticky case tabs, back-to-top button, focus-trapped accessible dialogs, keyboard support throughout.
- Empty / error / slow states for every list, with recovery actions.

**Decisions made**

- Hash routing (`#/…`) so deep links survive inside Decisions; the hash is remembered across the
  Decisions login redirect.
- All data behind `src/services/*`; sample data is seeded so case ids and links are stable.
- Brand: Montserrat; logo = the white BBB National Programs PNG from the current site
  (case-report.bbbnp.org, `src/assets/brand/bbbnp-logo-white.png`, added 2026-12-01). Colour tokens copied from the
  POC; the Share button blue was darkened slightly (#2f86b0) for white-text contrast.
- The generated API client (`src/api/apiclient.ts`, `stores/`, `types/`) is excluded from lint and
  left untouched.
- Relevance colours are dark green / navy / warm grey with the number always shown, so meaning never
  relies on colour alone.

**Open items / needs Decisions**

- Flows: Search Cases (with facet counts), Get Case, Related Cases, Bookmarks/Folders,
  Saved Searches, Monthly Reports (list + PDF). See `TODO(Decisions)` in the code.
- `CaseRecord` is missing advertiser, challenger, product, industry, case type, issues, disposition,
  documents, takeaways, footnotes, press release and abstract (`caseRecordMapper.ts`).
- Final policy URLs (privacy, terms) and portal-switcher URLs.
- Official logo as SVG (the current PNG is 900×267 and looks fine, but SVG stays sharp at any size) and font files.

**Ticket status (front end only – a separate developer builds the Decisions flows)**

- 1.2 Ingest & normalize – **waiting on backend.** No upload or exception forms in the front end; the
  case flows define the data. Front-end work is calling those flows from `src/services` once the
  endpoints and output shape are shared. Data the Case Library needs from the backend:
  one JSON schema per flow in `docs/backend-contract/` (`get-case-library.schema.json`,
  `get-case-library-filter-options.schema.json`): draft-07 JSON schema, one definition per
  Decisions data type, strings instead of enums, dates as ISO 8601 UTC.
  When wiring it: read dates by their first 10 characters (yyyy-mm-dd), not via local-time parsing.
  Each schema describes the real API call: POST body { "outputtype": "Json", "Request": {...} } with
  "Authorization: Bearer <JWT>", response { "Done": { "Response": {...} } } or { "Error": { "Message" } }.
  The flow names "Request" / "Done" / "Response" / "Error" must be agreed with the backend dev; confirm the
  first real response shape before wiring (Decisions groups outputs under the end step name).

**Demo controls rebuilt (2026-12-01)** – modelled on the POC panel, plus more:
- "Test as" user types (Licensed User, + Monthly Reports, Org Admin, BBBNP Admin) or roles one by one;
  the sample user name changes with the type.
- Billing Paid / Open invoice / Access restricted (as the POC), Account Active / Deactivated, Plan, Data.
- Role rules now enforced in the UI (start of ticket 6.4): Org Admin pages, BBBNP Admin area and Monthly
  Case Reports show an "access denied" page when opened directly without the role; the Monthly Reports
  button and menu link are hidden without it. All checks go through `src/lib/access.ts`.
- Not copied from the POC: "Licenses in plan" (no screen uses it until the account pages in phase 3).

**Get Case Library – connected to Decisions (2026-12-01)**
- Flow: `POST {portal}/restapi/onlinearchive/oaapiflows/caselibrary/shared/getcaselibraries` - code in
  `src/services/caseLibraryApi.ts` (mapping) and `src/services/decisionsApi.ts` (calls, auth, errors).
- Body sent: `{ "outputtype": "JSON", "CaseLibraryAPIRequestData": { "outputtype": "JSON", "Request": { ...filters } } }`;
  dates date-only (`"2026-01-01"`), omitted when empty; sort newest/oldest/popular/title.
- Response read: `{ "Done": { "CaseLibraryResponse": {...} } }` (current) and also the Swagger shape
  `{ "Done": { "CaseLibraryAPIResponse": { "Done": { "Response" } | "Error": { "Message" } } } }`. Nulls are tolerated.
- Used outside `npm run mock` for the Case Library and for Keyword Search without keywords. Keyword searches,
  case detail, related cases, bookmarks and filter options still use sample data until their flows exist
  (filter options: real builds show the fixed program list; other values come from the response facets).
- Auth: JWT as `Authorization: Bearer`. Decisions reports a bad/expired JWT as HTTP 500 "Could not validate JWT":
  the app clears the token and reloads once to get a fresh one, then falls back to the login page.
- `npm run localdev` signs in with a named session from `.env.localdevelopment.local`
  (`VITE_DEC_FORCE_SESSION_ID`, sent as `Authorization: Session <id>` - Decisions rejects it as Bearer).
  That file is git-ignored and excluded from sourcePackage.zip.
- Verified against local Decisions (localhost:8093): cards, dates, filter counts, user name; every filter,
  sort, date range, page and page size is sent correctly.
- **For the backend dev:** the flow returns the same 2 cases for any input (filters, sort and paging not
  applied yet), and Facets list only some values - return every value with Count 0 where none match.

**Header polish (2026-12-01)**
- Desktop header no longer wraps between 1024px and 1400px: compact mode (no "PREMIUM:" / "Current
  Portal:" labels, icon-only Help) below 1280px, labels from 1280px, wide logo + large nav text from 1400px.
- Account menu redesigned: navy identity card (avatar, name, email, organisation, plan + role badges),
  grouped links with icons (My account / Organization / BBB National Programs), current page highlighted,
  Log Out with icon. Mobile menu uses the same groups. Plan and role badges read `useAccess()`, so they
  show real values once that is connected to Decisions.

**Verified**

- `tsc -b` and `eslint .` clean.
- Clicked through every screen and pop-up in the in-app browser at 1440px, 768px and 375px
  (no horizontal scroll at 375px); Demo controls states checked.
- Not verified: running inside a real Decisions instance (`npm run localdev` needs a Decisions login).

## Next phases (from the master brief)

1. ~~Search & cases~~ (this sprint)
2. AI Search + Research Assistant, Case Data charts (hand-built, colour-blind safe, tooltips + table view)
3. Account & billing + edge cases (licenses, Invoice Me / Pay Now, last Org Admin guardrail, 16+ char passwords)
4. BBBNP Admin screens
5. Public sign-up: plans, 5-step subscribe, accept invite (routes already outside the login guard)
