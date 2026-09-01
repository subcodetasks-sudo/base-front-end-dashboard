# Feature-Based Architecture & TS Standards

## 1. Directory Structure
- **Routes:** `app/[locale]/` with route groups — `(auth)` and `(dashboard)`.
  New dashboard screens go under `app/[locale]/(dashboard)/` so they inherit
  `DashboardShell`. Route files stay thin (read `searchParams`, prefetch, hydrate).
- **Features:** `features/[feature-name]/` with:
  - `components/` — UI units for this feature.
  - `hooks/` — feature-specific logic (React Query hooks, filter hooks).
  - `services/` (or `queries/`) — data fetching / business logic.
  - `query-keys.ts` — the key factory (see @react-query.md §2).
  - `types/` — feature types/interfaces.
- **Shared:** `components/ui/` (primitive kit), `hooks/` (cross-feature, e.g.
  `use-mobile`), `lib/` (`utils.ts`), `i18n/`, `messages/`.

## 2. Naming Conventions
- **Files:** `kebab-case.tsx` / `kebab-case.ts` — including component files.
  (Some legacy files are PascalCase; new files are kebab-case.)
- **Components:** PascalCase function name; filename is its kebab-case form
  (`stat-card.tsx` → `StatCard`).
- **Hooks:** `use-<thing>.ts` exporting `useThing`.

## 3. Strict Coding Syntax
- **TypeScript only.** No `.js`. No `any` (use `unknown` + narrowing, or a real type).
- **Regular functions** for components and top-level service functions —
  `function Name() {}`, never `const Name = () => {}`.
- **One component per file.** Helper components move to their own file.
- **Inline default export** for the primary component:
  `export default function ComponentName() { … }` — not a bottom-of-file export.
- Named exports are fine for hooks, `queryOptions`, key factories, types, utils.

## 4. Verified Service Creation (the "Check-Before-Type" Rule)
Before writing any interface for a new service:
1. **Identify the endpoint** (exact backend route).
2. **Fetch real data** with the `curl` / `fetch` MCP tool against the real or
   mock server.
3. **Validate** the response: nullable fields (`string` vs `string | null`),
   nested objects vs flat IDs, date formats (ISO vs timestamp), and the
   list envelope shape (`{ rows, total }` vs bare array vs `{ data, meta }`).
4. **Then** generate the `interface` from what you actually saw.

## 5. Data Flow (see @server-first.md)
Default: server page parses `searchParams` → client feature component → feature
hook (builds key via factory) → `fetch` to the backend from the browser → cache.
Optional above-the-fold optimization: the server page also `prefetchQuery`s the
first query with the same key and wraps it in `<HydrationBoundary>`.
