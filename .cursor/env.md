# Environment Variables

Never read `process.env` directly in app code. All access goes through a single
validated module so a missing/malformed var fails at boot, not at runtime.

## 1. `lib/env.ts`
- Define one `zod` schema for every var the app uses, split into `server` and
  `client` groups.
- Parse `process.env` once at module load; `throw` with a readable message listing
  what's missing.
- Export a typed `env` object. `NEXT_PUBLIC_*` vars are safe on both sides; non-
  public vars must only be referenced from server code (guard with `typeof window`
  or keep them out of the client group entirely).

```typescript
import { z } from 'zod';

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_VAPID_KEY: z.string().min(1),
  // …one line per var, all of them
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(
    `Invalid environment variables:\n${parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n')}`,
  );
}

export const env = parsed.data;
```

## 2. Rules
- Import `env` from `@/lib/env`; never `process.env.X` outside this file.
- Client-exposed vars **must** be `NEXT_PUBLIC_`-prefixed. Anything secret
  (private API keys, tokens) must not be — and must not be imported into a
  `'use client'` module.
- Add every new var to the schema **and** to `.env.example` (committed, with
  placeholder values) in the same change.
- No fallback literals for required vars (`process.env.X ?? 'https://…'`) — if
  it's required, let validation fail.
- The existing Firebase config (`features/notifications/services/firebase-client.ts`)
  and `NEXT_PUBLIC_API_URL` (@api-client.md) read from `env`.
