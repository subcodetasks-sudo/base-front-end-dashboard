# TanStack Query Standards (v5)

## 1. Global Error Handling & Toasts
- **Centralized:** All error notifications are handled globally via `QueryCache`
  and `MutationCache` callbacks when the `QueryClient` is created in
  `app/providers.tsx`.
- **Component cleanliness:** DO NOT call `toast.error()` (or any popup) inside
  components, hooks, `onSuccess`, or `onError`. Mutations may toast *success*
  locally when it's a direct response to a user action.
- **Visual feedback:** Components use `isError` / `error` / `isPending` from the
  hook for inline UI (disabled buttons, red borders, error rows) — never for
  global notifications.

## 2. Query Keys — the Factory Pattern
- **Never** use inline string arrays (`['users']`, `['users', id]`).
- Every feature has a `query-keys.ts` in its root exporting one factory object.
- List keys **must** fold in the filter/pagination params so each filtered view
  caches independently and the server can prefetch the exact key.

```typescript
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  summary: (range: DateRange) => [...userKeys.all, 'summary', range] as const,
};
```

- Pair each key with a `queryOptions({ queryKey, queryFn })` helper (colocated in
  the feature's `services/` or `queries/` folder) so the client hook and any
  optional server prefetch share one definition.

Data is fetched **client-side by default** (requests + real responses show up in
the browser Network tab). Server prefetch/hydration is opt-in for above-the-fold
data only — see @server-first.md §2–3.

## 3. Custom Hooks
- Client components never call `useQuery` with raw options inline. Each feature
  exposes hooks from `features/[name]/hooks/`:
  `use-user-list.ts`, `use-user-detail.ts`, `use-users-summary.ts`.
- A hook owns: reading URL params, building the key via the factory, passing
  `queryOptions`, and returning a narrow, typed shape to the component.
- Regular function syntax: `export function useUserList() { … }`.

## 4. Lists, Pagination & Sorting
- Server-driven pagination. The query function sends `page`, `pageSize`, `sort`,
  and filters; the API returns `{ rows, total }`.
- Set `placeholderData: keepPreviousData` on paginated list queries so the table
  keeps the previous page visible while the next loads (no collapse / flicker).
- Derive `pageCount` from `total`; expose `isPlaceholderData` so the UI can
  disable the "next" control at the last page.
- For feeds / infinite scroll use `useInfiniteQuery` with `getNextPageParam`.

## 5. Mutations & Invalidation
- After a successful mutation, `queryClient.invalidateQueries({ queryKey:
  userKeys.lists() })` (and the affected `detail`). Invalidate the *narrowest*
  key that covers the change.
- Use optimistic updates only for fast, low-risk toggles (e.g. status switches);
  always implement the `onError` rollback via `onMutate` context.

## 6. Defaults
- Global `staleTime` is 60s (`app/providers.tsx`). Override per-query when data is
  more or less volatile; don't lower it globally.
- Set `refetchInterval` explicitly for live dashboard tiles rather than writing
  manual polling.
