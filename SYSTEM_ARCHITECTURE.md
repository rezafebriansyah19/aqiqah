# System Architecture

## Repository state

The inspected workspace contains Git metadata only: no tracked/untracked application files, package manifests, dependencies, database/environment configuration, deployment files, commits, or configured remote. There is no existing implementation to preserve or conflict with. The specified Next.js/Fastify split is compatible with a modular monorepo; the requested surface must be delivered by gated phases.

## Proposed repository layout

```text
.
|-- apps/web                 # Next.js App Router, localized public/admin UI
|-- apps/api                 # Fastify REST API, Sequelize migrations/seeders
|-- packages/shared          # Runtime-neutral constants/contracts only
|-- docs                      # Runbooks and architecture decisions
|-- infrastructure            # Docker/Nginx as introduced by approved phases
|-- package.json              # npm workspaces and root scripts
|-- package-lock.json
|-- .env.example              # Names and safe sample values only
|-- .gitignore
`-- docker-compose.yml        # Local development services only
```

## Runtime boundaries

- **Web:** Next.js App Router. Prefer Server Components for public/read-only pages; Client Components only for cart, forms, and admin interactions. CSS Modules and custom properties; no Tailwind. Localized `/id` and `/en` routing via next-intl. Browser config contains no secrets.
- **API:** Fastify owns validation, authentication, authorization, business rules, persistence orchestration, and `/api/v1` error contracts. Route plugins stay thin; services use repositories/data access.
- **Database:** MySQL 8, schema/database `aqiqah`, Sequelize models plus explicit migrations. No production schema sync/alter. Use database constraints and transactions for invariants.
- **Shared:** stable environment-neutral contracts/constants only. Never share Sequelize models, secrets, or server-only modules with the client.
- **Files:** evidence needs a private storage adapter. Production storage must be private S3-compatible storage or an approved equivalent, with generated keys, upload validation, authorization-mediated reads, and retention policy. Never serve evidence from a public directory.

## API module boundaries

Organize `apps/api/src/modules/<module>/` into route/schema, controller, service, repository, and model concerns as needed. Modules: auth; users/roles/permissions; business-settings/audit; catalog; customers/addresses; orders/history; payments/bank accounts/receipts; reviews; delivery/operations; analytics; notifications. Cross-module workflows use one Sequelize transaction; avoid network calls between local modules.

## Critical workflows

1. **Order:** validate request; load published products/options; calculate on server; snapshot item details; create customer/order/items/history and hashed random tracking credential in one transaction; return public reference plus raw token once. Add idempotency before retries.
2. **Payment:** accept private evidence as unverified; finance-authorize decision; lock payment/order; validate amount/state; record decision/audit; create exactly one receipt using unique payment constraint; notify only after commit.
3. **Status:** enforce actor permission and allowed transition; update status and append immutable history in one transaction. Keep payment state independent.
4. **Receipt:** resolve opaque verification token; expose authenticity/status only. PDF rendering cannot create or verify payment.

## Authentication and deployment direction

Staff authentication uses securely hashed passwords and short-lived signed sessions/tokens in HttpOnly, Secure-in-production, SameSite cookies. Prefer same-site web/API deployment or allowlisted origins; cookie mutations require CSRF defense. Public tracking uses a separate high-entropy token stored hashed, rate-limited and scoped to one order.

Compose initially runs MySQL and the two apps only when needed. Pin versions, use health checks and local named volumes, and never place production secrets/data in development compose. Production topology, TLS, backups, storage, monitoring, domain, and host are undecided.

## Decisions and risks

- Modular monolith preserves transaction integrity and limits operational burden at launch.
- Use exact money representation: provisional IDR integer rupiah, or DECIMAL if sub-unit policy requires; never floating point.
- Immutable order snapshots and restrictive public projections protect history and personal data.
- Missing business identity/policies/catalog require configurable settings and release gates.
- Requested scope is large; each feature needs acceptance tests and must not be called complete while mocked.
- Runtime: Node v22.18.0 and Docker Compose v5.0.1. PowerShell `npm` shim is broken because it references a missing global `npm-cli.js`; `C:\Program Files\nodejs\npm.cmd` reports npm 10.9.3. Verify Active LTS and package engine compatibility in Phase 1. Compose version printed with a denied Docker config warning; containers were not tested.

## Phase 1 plan

1. Verify Node Active LTS, npm workspace behavior, and stable package versions from official docs; pin and record versions.
2. Add root workspaces and minimal JS-only `apps/web`, `apps/api`, and `packages/shared` skeletons, scripts, lockfile, `.env.example`, and ignore rules.
3. Add Fastify health endpoint, config/validation/error/logging, versioned prefix, and Next App Router locale shell with CSS Modules.
4. Add Sequelize/MySQL config and first reversible infrastructure migration plus clearly labeled development seed; no real business data.
5. Add Compose for local MySQL/apps with health checks.
6. Verify clean install, lint, tests, migration up/down against disposable MySQL, API health, Next build, and Compose startup where permitted.

Phase 1 can establish a local foundation, but production is blocked by missing business identity, policies, deployment host/domain, secrets, and storage decisions.
