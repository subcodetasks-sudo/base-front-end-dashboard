<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Rules

This is a Next.js 16 admin dashboard (RSC, `next-intl` AR/EN + RTL, TanStack Query
v5, RHF + zod, recharts, local shadcn UI kit).

**Package manager: npm only** (`package-lock.json`). Never run pnpm/yarn/bun or
commit their lockfiles.

The full ruleset lives in `.cursor/` and applies to **every** agent, not just
Cursor:

- `.cursor/.cursorrules` — start here; overview + workflow + index of the rest.
- `.cursor/architecture.md` — feature folders, naming, TS syntax rules.
- `.cursor/testing.md` — TDD workflow; Vitest + Testing Library + MSW.
- `.cursor/server-first.md` — RSC for rendering, client-first data, opt-in hydration.
- `.cursor/react-query.md` — query-key factories, list/pagination hooks.
- `.cursor/api-client.md` — the one shared HTTP client.
- `.cursor/dashboard.md` — dashboard pages: stat cards, tables, filters, charts.
- `.cursor/components.md` — UI hierarchy, shadcn kit, charts, tables.
- `.cursor/skeletons.md` — pixel-perfect skeleton + `loading.tsx` for every page.
- `.cursor/styling.md` — Tailwind: no arbitrary values, no hardcoded colors/sizes.
- `.cursor/rtl.md` — RTL/LTR + mobile-first; logical utilities, flipping icons.
- `.cursor/forms.md` — react-hook-form + zod.
- `.cursor/auth.md` — route groups, `proxy.ts` gate, tokens, error boundaries.
- `.cursor/performance.md` — code splitting, query efficiency.
- `.cursor/env.md` — validated env access via `lib/env.ts`.
- `.cursor/constants.md` — constants files + the project prefix.
- `.cursor/i18n.md` — no URL locale, no conditional text, number/date/currency.

Read the files relevant to your task before writing code.
