# Auth, Route Protection & Error Boundaries

## 1. Route Groups
- `app/[locale]/(auth)/` — unauthenticated screens (login, forgot/reset password).
  Its `layout.tsx` is the centered card shell.
- `app/[locale]/(dashboard)/` — everything behind login; wrapped by
  `DashboardShell`. Assume an authenticated user in these components.
- New authed screens go under `(dashboard)`; new public screens under `(auth)`.

## 2. Middleware / `proxy.ts`
- Next 16 uses `proxy.ts` (the renamed middleware) — currently runs the
  `next-intl` middleware only.
- Add the auth gate here: if there's no session and the path is under
  `(dashboard)`, `redirect` to `/login` (locale-aware). Keep the `next-intl`
  middleware composed, don't replace it.
- Matcher already excludes `api`, `_next`, static files — keep that.

## 3. Token Handling
- Access token lives in memory (module singleton + context), refreshed via a
  refresh token in an httpOnly cookie (set/rotated by the backend or a route
  handler). Don't put the access token in `localStorage`.
- The API client attaches it to every request and handles refresh-on-401
  (@api-client.md §2).
- On a hard `401` (refresh failed): clear session once, `redirect('/login')`,
  and drop the React Query cache (`queryClient.clear()`).

## 4. Current User
- One `useCurrentUser()` hook backed by a long `staleTime` query
  (`userKeys` / `authKeys.me`). Gate role-specific UI on its data — never on a
  value duplicated into component state.
- Prefetch `me` in the `(dashboard)` layout if it improves first paint.

## 5. Error & Not-Found Boundaries
- Each route group has an `error.tsx` (client component, `reset` button, generic
  translated message — no stack traces to users) and a `not-found.tsx`.
- `(dashboard)/error.tsx` renders **inside** the shell so nav stays usable;
  `(auth)/error.tsx` uses the plain card shell.
- Route-level `loading.tsx` provides the skeleton for full-page loads.
- Let expected data errors surface as inline states from hooks (@dashboard.md §3);
  reserve `error.tsx` for render-time / unexpected failures.

## 6. Firebase / Notifications
- `firebase` here is for FCM push (the `notifications` feature), not the auth
  provider. Don't wire Firebase Auth unless explicitly asked.
