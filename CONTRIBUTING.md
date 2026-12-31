# Contributing to Hireable

## Keyless contributor quickstart (frontend)

You do not need provider API keys to work on most frontend UI, accessibility, copy, or unit tests.

```bash
git clone https://github.com/rishav-raj-genx/Hireable.git
cd Hireable/frontend-core
corepack enable
pnpm install
pnpm test
pnpm typecheck
pnpm dev
```

- `pnpm test` runs the Vitest suite (`vitest run`).
- `pnpm typecheck` runs `tsc --noEmit`.
- `pnpm lint` runs `next lint`.
- Open the local URL printed by `pnpm dev` (Next.js default: http://localhost:3000).

If a `.env.example` file is present in `frontend-core`, copy it to `.env.local` and leave provider keys blank for keyless UI/test work. Features that call Supabase, AI providers, LiveKit, or other external services may be unavailable or show their empty/error states until real keys are configured — that is expected for keyless contribution. Never commit real keys or a filled `.env.local`.

## Canonical route map

Routes below are the top-level segments under `frontend-core/app`. Route groups such as `(auth)` and `(public)` do not add a URL segment.

| URL | Source folder | Purpose |
| --- | --- | --- |
| `/` | `app/page.tsx` | Landing page |
| `/login`, `/signup`, `/onboarding` | `app/(auth)/...` | Authentication and onboarding |
| `/dashboard` | `app/dashboard` | Signed-in dashboard |
| `/student` | `app/student` | Student area |
| `/admin` | `app/admin` | Admin area |
| `/profile` | `app/profile` | Profile |
| `/resume`, `/linkedin`, `/github`, `/portfolio` | matching `app/...` folders | Profile audits |
| `/interview`, `/voice-interview`, `/interview-prep`, `/explain`, `/explain-twice`, `/playground`, `/readiness` | matching `app/...` folders | Practice and readiness |
| `/jobs` | `app/jobs` | Job opportunities |
| `/roadmap`, `/pricing`, `/privacy`, `/terms` | matching `app/...` folders | Public pages |
| `/api/...` | `app/api` | Route handlers (not pages) |

When you add or rename a top-level route, update this table in the same pull request.

## Pull requests

- Keep each PR scoped to one issue where possible and reference it (for example, `Refs #147`).
- Add or update a test under `frontend-core/tests` for behaviour changes.
- State in the PR description which checks you ran, or say clearly if you could not run them.
