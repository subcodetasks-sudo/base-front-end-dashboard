# Dashboard Page Standards

Applies to every route under `app/[locale]/(dashboard)/`. Pages live inside the
`(dashboard)` group so they inherit `DashboardShell` (RTL sidebar on `side="right"`
+ navbar). Do not add another layout wrapper inside a page.

## 1. Page Anatomy
A dashboard page is composed top‑to‑bottom of:
1. **Page header** — title (`t(...)`), optional description, primary action button.
2. **Filter bar** — search, selects, date-range; state lives in the URL (see §4).
3. **Stat / KPI row** — `Card`-based summary tiles, responsive grid.
4. **Content** — a data table, a chart grid, or both.

Keep the page component a thin Server Component. Each block above is its own
Feature Component in `features/[name]/components/`. If a page file passes 150
lines, split it.

## 2. Stat / KPI Cards
- Build on `@/components/ui/card`. One `StatCard` component per feature, reused.
- Show: label, formatted value, optional delta (%) with direction + color, icon
  from `lucide-react` via the `size` prop.
- Format every number/currency/percentage through the i18n helpers (@i18n.md).
  Never concatenate a unit onto a raw number.
- Layout: `grid gap-4 sm:grid-cols-2 xl:grid-cols-4` (adjust count to the data).
- While loading, render `<Skeleton>` blocks with the same dimensions — no layout shift.

## 3. Data Tables
- Use `@/components/ui/table` primitives. For sorting/selection/column logic,
  keep the state in a `use-<entity>-table` hook, not in the presentational component.
- Server-driven by default: page, page size, sort, and filters are query params
  sent to the API; the server returns `{ rows, total }`. Do **not** fetch the full
  list and paginate on the client.
- Pagination UI: `@/components/ui/pagination`. Show total count and current range.
- Row actions go in a `@/components/ui/dropdown-menu` triggered by an icon button.
- States (mandatory):
  - **Loading:** skeleton rows (same column count) — use `keepPreviousData` so the
    table doesn't collapse between pages (@react-query.md §4).
  - **Empty:** `@/components/ui/empty` with a short message and, if relevant, a CTA.
  - **Error:** inline error row/banner from the hook's `isError`; the global
    `QueryCache` handler already fires the toast (@react-query.md §1).
- Every column header, action, and status label is a translation key.

## 4. Filters & URL State
- Filter/sort/pagination state is the **source of truth in the URL search params**,
  not `useState`. This makes views shareable, back-button correct, and keeps the
  client query key and any optional server prefetch in sync.
- The client feature hook reads the params, builds the key via the factory, and
  fetches from the browser — you see each request/response in the Network tab.
- Optional: `page.tsx` `await`s + `zod`-parses `searchParams` and prefetches the
  above-the-fold query with those same values (@server-first.md §3).
- Update on the client: a `use-dashboard-filters` hook wraps
  `useRouter`/`useSearchParams` from `@/i18n/navigation` (never `next/navigation`
  directly — locale-aware) and writes params. Debounce free-text search (~300ms).
- Resetting a filter removes the param entirely rather than setting `""`.

## 5. Charts
- Use `@/components/ui/chart` (`ChartContainer`, `ChartTooltip`,
  `ChartTooltipContent`, `ChartLegend`) wrapping `recharts`. Do not import
  `recharts` straight into a page.
- Define a typed `ChartConfig` for series labels/colors; pull colors from CSS
  variables / theme tokens, never hardcoded hex.
- Wrap each chart in a `Card` with a translated title + description.
- RTL: charts render inside the RTL shell. Reverse category axes where reading
  order matters and verify tooltips/legends read correctly in `ar`.
- Loading = a skeleton at the chart's exact height (@skeletons.md), inside the
  same titled `Card`.
  Empty = a centered "no data for this range" message, not a blank axis.
- Format axis ticks and tooltip values with the i18n number/date helpers.

## 6. Date Ranges
- Use `@/components/ui/calendar` (react-day-picker) in a `@/components/ui/popover`.
- Store the range as ISO date strings in the URL (`from`, `to`).
- Format with `date-fns` + the active locale (`ar-SA` / `en-US`).
- Provide quick presets (Today, 7d, 30d, This month) as translation keys.

## 7. Real-time / Notifications
- The `notifications` feature (FCM via `firebase`) already wires the bell + toasts.
  Reuse it; don't add a second notification channel.
- For values that should refresh while the tab is open, prefer a sensible
  `refetchInterval` on the query over manual polling logic.

## 8. Responsiveness & Density
- Mobile: sidebar collapses (handled by the shell). Stat grids stack; tables
  scroll horizontally inside `overflow-x-auto` — never squash columns.
- Use `@/hooks/use-mobile` when a component genuinely needs a different layout,
  not for cosmetic tweaks (prefer Tailwind breakpoints).
