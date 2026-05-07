# propflo-c (Neev)

Next.js App Router app — PostgreSQL (Prisma), auth, dashboard modules for sales, leasing, facilities, finance, and more.

## Environment

Copy `.env.example` to `.env` and set real values. **`.env` is gitignored** (secrets must not be pushed).

```bash
cp .env.example .env
```

Required variables are documented in `.env.example` (`DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, optional Supabase).

## Install and run

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
pnpm build
```

## Deploy

Typical target: Vercel + managed Postgres. Set env vars in the hosting dashboard (same keys as `.env.example`).
