# Rendering & Data-Fetching Strategy

## 1. Server Components (RSC) — for rendering, not for data
- **Default:** every component is a Server Component.
- **`'use client'`** only for: hooks, event handlers, `recharts`/browser-only UI,
  `useSearchParams`/router writes, or anything using context.
- Dashboard shell pieces (`DashboardShell`, sidebar, navbar) are already client;
  the pages they wrap should still be mostly server.

## 2. Data fetching defaults to the client
- **Default:** fetch data in client components via React Query hooks
  (@react-query.md §3). This keeps the app's requests and the **real backend
  responses visible in the browser Network tab** — essential for debugging and
  for the "Check-Before-Type" schema step (@architecture.md §4).
- The API client (`fetch` wrapper in `lib/` or the feature `services/`) runs in
  the browser, attaches the auth token, and hits the backend directly — no extra
  Next.js hop.
- Do **not** reach for Server Actions for dashboard mutations. Client
  `useMutation` → API is simpler and also shows up in the Network tab. Server
  Actions are only justified when a secret or httpOnly cookie must stay server-side.

## 3. Server prefetch + Hydration — opt-in, above-the-fold only
Use this **only** when a route's first paint clearly benefits from arriving with
data instead of skeletons (main KPI row + first page of the primary table).
Everything interaction-driven (pagination past page 1, filter changes, secondary
charts, drawers, detail panels) stays client-fetched.

When you do opt in:
- `await queryClient.prefetchQuery(options)` using params parsed from
  `searchParams` — the **same** key the client hook will use (key factory).
- Prefetch those few queries in parallel with `Promise.all`.
- Wrap the subtree in `<HydrationBoundary state={dehydrate(queryClient)}>`; no
  prop drilling — client components read from the cache.
- Fresh `QueryClient` per request (never the browser singleton).
- The server-side `fetch` must forward the caller's auth token explicitly.

Small or highly-interactive routes: skip prefetch entirely, use a `loading.tsx`
skeleton, and let the client hooks fetch on mount.

## 4. Reading Route Input (Next.js 16)
- `params` and `searchParams` are **Promises** — `await` them in the page.
- Parse `searchParams` (filters, `page`, `pageSize`, `sort`, `from`, `to`) with a
  `zod` schema. Reuse that parsed object for the key factory (and for prefetch if
  the route opts in).
- Call `setRequestLocale(locale)` where required by `next-intl` (see
  `app/[locale]/layout.tsx`).

## 5. Streaming & Suspense
- If a route opts into prefetch, wrap slow below-the-fold blocks in `<Suspense>`
  with a skeleton so the shell + KPIs paint first.
- Prefer `loading.tsx` / route-level skeletons for full-page loads.

## 6. Services
- All API calls live in the feature's `services/` (or `queries/`) folder.
- Regular `export async function` syntax — no arrow functions, no default export
  for service functions.
- A service function does one request and returns typed data; it does not read
  React context or trigger toasts.
