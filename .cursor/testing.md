# Test-Driven Development

TDD is the default workflow, not an afterthought. Write the failing test first,
make it pass, refactor.

> Read the current testing setup in `vitest.config.ts` / `vitest.setup.ts` and any
> existing `*.test.ts(x)` before adding tests — match the established patterns.

## 1. Toolchain
- **Runner:** Vitest (`npm run test`, `npm run test:watch`).
- **DOM:** `@testing-library/react` + `@testing-library/user-event`, `jsdom` env.
- **Network:** MSW (`msw`) — mock at the HTTP boundary, never mock `fetch` or the
  API client by hand.
- **Assertions:** `@testing-library/jest-dom` matchers.
- No snapshot tests for anything non-trivial — assert behavior, not markup.

## 2. The Loop
1. **Red:** write a test that expresses the next small behavior; run it, watch it fail.
2. **Green:** write the minimum code to pass.
3. **Refactor:** clean up with the test green.
4. Commit in small increments; never commit a red test.

## 3. What to Test (and What Not)
**Test:**
- Custom hooks — query/mutation hooks with MSW handlers (loading → success →
  error, `keepPreviousData`, invalidation).
- `zod` schemas — valid input parses, each invalid case yields the right message key.
- Formatters / helpers (`formatCurrency`, `formatNumber`, date helpers) — both `ar`
  and `en`, including Eastern Arabic numerals and RTL.
- Feature components — user-visible behavior: renders the skeleton while loading,
  the empty state with no rows, the error state on failure, fires the right
  mutation on submit, disables submit while pending.
- URL-state / filter hooks — param read/write, debounce, reset removes the param.
- Access-control logic — role gating shows/hides the right controls.

**Don't test:**
- `components/ui/*` primitives (upstream) or Next.js internals.
- Exact class names / DOM structure / styling.
- Third-party libs (React Query, RHF) themselves.

## 4. Conventions
- Co-locate: `x.ts` → `x.test.ts`, `x-table.tsx` → `x-table.test.tsx`.
- One `describe` per unit; test names read as behavior
  (`it('removes the filter param when cleared')`).
- Use `screen` + role/label queries (`getByRole`, `getByLabelText`) — not test-ids
  unless there's no accessible handle (and if there isn't, that's an a11y bug).
- Render helpers: a `renderWithProviders` wrapping `QueryClientProvider` (fresh
  client per test, `retry: false`), `NextIntlClientProvider` with real messages,
  and `DirectionProvider`. Test RTL by rendering with the `ar` locale.
- MSW: one `server` in `vitest.setup.ts` (`beforeAll listen` / `afterEach
  resetHandlers` / `afterAll close`); override per-test with `server.use(...)`.
- Keep tests deterministic — no real timers (`vi.useFakeTimers` for debounce), no
  real network, no shared mutable state between tests.

## 5. Coverage Expectations
- Every new hook, schema, helper, and feature component ships with tests in the
  same change. A PR that adds logic without tests is incomplete.
- Bug fix = first a test that reproduces the bug (red), then the fix.
- Aim for meaningful coverage of branches (states, roles, locales), not a %.
