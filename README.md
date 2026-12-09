# LET'S KLIK AQIQAH.ID

Foundation for a bilingual business platform. The project is in Phase 1; no commerce, admin, or production transaction features are implemented yet.

## Requirements

- Node.js `22.18.x` and npm `10.9.x` or `11.x` (engine range is pinned in `package.json`).
- MySQL 8.4 for local API/database work, or Docker Desktop with Compose v2+.
- Copy `.env.example` to `.env` and replace the local database passwords before starting services.

## Install and run locally

```powershell
npm ci
npm run dev:api
```

In a second terminal:

```powershell
npm run dev:web
```

Web runs at `http://localhost:3000` and redirects to `/id`. API liveness is `http://localhost:4000/api/v1/health/live`; readiness also checks MySQL at `/api/v1/health/ready`.

Run local infrastructure with Docker Compose:

```powershell
docker compose up --build
```

The default Compose passwords are local-only placeholders, not secure deployment values. Compose stores database data in the named `mysql-data` volume. The Compose stack does not automatically apply migrations; run them explicitly after MySQL is healthy.

## Database migrations

```powershell
npm run db:migrate
npm run db:seed
npm run db:migrate:undo
```

The initial migration creates only the reversible `system_metadata` foundation table in database `aqiqah`. The development seed adds a schema marker and no business or customer data. Never run the undo command against production; production migration/rollback requires an explicit change and recovery plan.

## Quality checks

```powershell
npm run lint
npm test
npm run build
```

The API tests use Fastify's in-process injector. Migration unit tests verify the migration interface; a real MySQL up/down migration and Compose health test must also run in an environment with the database service available.

## Environment variables

See `.env.example`. `DATABASE_NAME` is validated to remain `aqiqah`. `AUTH_COOKIE_SECRET` is required before starting in production mode. Do not commit `.env`, real bank details, real user credentials, or customer data.

## Decisions and boundaries

- Web/API are separate npm workspaces; JavaScript only.
- Web uses Next.js App Router, next-intl, and CSS Modules. No design-system or commerce scope is part of this phase.
- API uses Fastify `/api/v1`; Sequelize migrations own schema changes. Runtime never calls Sequelize `sync`.
- PWA, Redis, queues, sockets, object storage, and Nginx are deferred until a phase needs them.
- Business identity, domain, address, contact, approved offers, prices, and policies remain unconfigured.

## Architecture and requirements

See `PRODUCT_REQUIREMENTS.md`, `SYSTEM_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `DESIGN_SYSTEM.md`, `SECURITY.md`, and `DEVELOPMENT_ROADMAP.md`.
