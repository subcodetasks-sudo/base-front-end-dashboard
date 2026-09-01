# Performance & Bundle

The dashboard shell is RSC (cheap). Keep the client bundle and re-renders in check
in the interactive parts.

## 1. Code Splitting
- **Charts:** `recharts` is large. Load chart components with
  `next/dynamic(() => import('./x-chart'), { ssr: false, loading: () => <Skeleton/> })`.
  Never import `recharts` (or a chart wrapper) into a route file directly.
- Heavy, below-the-fold, or modal-only widgets (rich editors, export dialogs,
  date-range calendars, data-heavy drawers) → `next/dynamic`.
- Don't dynamic-import small always-visible components — the overhead isn't worth it.

## 2. React Query Efficiency
- Global `staleTime` 60s; raise it for rarely-changing reference data (roles,
  lookups, current user) so navigation is instant.
- `placeholderData: keepPreviousData` on paginated lists (no refetch flash).
- Show a subtle background-refetch indicator from `isFetching` (not `isLoading`)
  so stale-while-revalidate doesn't look frozen or flash skeletons.
- `select` to narrow query results so components re-render only on relevant changes.
- Consider `useSuspenseQuery` + a route `loading.tsx` / `<Suspense>` when a view
  genuinely can't render without the data — cleaner than manual `isLoading` forks.

## 3. Render Discipline
- Filter/search inputs: keep keystrokes in local state, **debounce** (~300ms)
  before writing URL params / firing the query. Don't key the query on every char.
- Memoize expensive derived data (table row transforms, chart series) with
  `useMemo`; stabilize callbacks passed to long lists.
- Virtualize tables/lists beyond ~100 rows rather than raising the page size.
- Prefer server-side pagination/sort/filter over shipping large datasets.

## 4. Assets & Fonts
- `next/image` for all raster images; set `sizes`/dimensions.
- Font is already optimized via `next/font` (`app/[locale]/layout.tsx`) — don't
  add `<link>` font tags.
- Import only the `lucide-react` icons you use (named imports — already tree-shaken).

## 5. Measure
- Check the **Network tab** (requests are client-side by design) for waterfalls —
  parallelize independent queries, don't chain hooks.
- `@next/bundle-analyzer` before adding any dependency over ~30 kB.
- Watch for duplicate data fetching: one query key per logical resource+params.
