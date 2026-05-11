# TaskFlow Pro

A full-stack personal task management SaaS app — create, organize and track tasks with priorities, due dates, categories, and a live dashboard.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — express-session secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Auth: Replit Auth (OpenID Connect + PKCE)
- API codegen: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- Frontend: React + Vite, wouter routing, shadcn/ui, Tailwind v4, framer-motion
- Build: esbuild (CJS bundle for server)

## Where things live

- `lib/db/src/schema/auth.ts` — `usersTable` + `sessionsTable` (Replit Auth mandatory tables + bio field)
- `lib/db/src/schema/tasks.ts` — `tasksTable` (tasks with userId FK)
- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas (do not edit)
- `lib/replit-auth-web/src/use-auth.ts` — `useAuth()` hook for frontend auth state
- `artifacts/api-server/src/` — Express server: routes, auth middleware, app entry
- `artifacts/taskflow-pro/src/` — React frontend: pages, components, App.tsx

## Architecture decisions

- OpenAPI spec first: all types and hooks are generated from the spec, never hand-written
- Replit Auth handles login/session; `usersTable` is the canonical user store
- `useAuth()` in frontend calls `/api/auth/user` directly; do NOT use generated hooks for auth state
- Tasks are user-scoped with `userId` FK + cascade delete
- Frontend uses wouter with `BASE_URL` base path for proxy routing

## Product

- Landing page with feature highlights and sign-in CTA
- Dashboard: live stats (total, completed, pending, high priority, completion rate, overdue), recent tasks with inline toggle
- Tasks pages: All / Pending / Completed with search, priority filter, sort, and per-task edit/delete/toggle
- Task modal: create or edit tasks (title, description, priority, status, due date, category)
- Profile page: view + edit display name and bio
- Settings page: dark/light/system theme switcher, sign-out
- 404 not found page

## User preferences

- Uses Replit Auth — never JWT or bcrypt
- PostgreSQL + Drizzle ORM — never MongoDB
- TypeScript strict throughout

## Gotchas

- `AuthUser` type has `firstName`, `lastName`, `profileImageUrl` — NOT a `name` field
- Never call service ports directly; always go through the shared proxy at `localhost:80`
- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change
- `usersTable` is defined in `lib/db/src/schema/auth.ts` — do NOT create a separate users schema

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `replit-auth` skill for auth route and middleware details
