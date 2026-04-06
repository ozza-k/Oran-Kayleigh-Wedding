# Workspace

## Overview

pnpm workspace monorepo using TypeScript. This is an invite-only wedding web app for Oran & Kayleigh.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite (artifacts/wedding-app)
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Animation**: Framer Motion

## Wedding App Features

- Invite-only with passcode entry (no account signup)
- Guest passcode: `ORANKAYLEIGH2025`
- Admin passcode: `WEDDING_ADMIN_2025`
- Guest name saved in localStorage after passcode entry
- Home page with O&K monogram logo + Log out link
- Info section: Timings, Meal Menu, Drinks Menu, About Us
- Photo feed: guests upload & share photos with descriptions
- Song requests: iTunes search API, upvoting, DJ suggestion note
- Give a Gift: PayPal donation flow with amount entry
- Guest Notebook: private per-guest messages
- Admin dashboard: view all guestbook entries, toggle song requests on/off

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/wedding-app run dev` — run frontend locally

## Artifacts

- `artifacts/wedding-app` — React/Vite frontend (preview at `/`)
- `artifacts/api-server` — Express API server (serves at `/api`)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
