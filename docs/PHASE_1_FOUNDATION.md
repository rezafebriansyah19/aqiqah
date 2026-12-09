# Phase 1: Foundation

## Scope

This phase establishes a JavaScript npm-workspace monorepo, a minimal Next App Router locale shell, Fastify API with versioned liveness/readiness endpoints, centralized environment validation and error handling, Sequelize/MySQL configuration and a reversible foundation migration, and a local Compose topology. It does not implement Phase 2 design components or any commerce/business workflows.

## Architecture choices

- npm workspaces keep web, API, and a minimal shared package together while preserving deployable boundaries.
- The API authenticates DB connectivity before listening; readiness probes DB independently and liveness does not.
- Migrations are explicit Sequelize CLI files. Runtime has no automatic schema synchronization.
- The initial migration creates only `system_metadata`, avoiding speculative business schema before its implementation phase.
- API errors return a stable request-correlated envelope and do not expose internal 5xx details. Pino redaction covers common credential/evidence paths.
- next-intl establishes `/id` and `/en` with Indonesian default and localized metadata. The shell is deliberately not a finished site.
- Compose uses a persistent local MySQL volume and placeholder credentials. It does not apply migrations automatically.

## Verification record

Pending execution in the current environment. The release checks are `npm ci`, `npm run lint`, `npm test`, `npm run build`, migration up/down against a disposable MySQL database, and `docker compose up --build` with health checks. Record exact results and any host limitation here before declaring Phase 1 complete.

## Known environment constraints

The host reported Node.js 22.18.0. The npm command has reported 10.9.3 and 11.6.0 through different launch paths, so the project allows npm 10.9+ through 11.x and records npm 11.6.0 as the package-manager baseline. The PowerShell npm shim points at a missing global npm-cli. Docker Desktop service was stopped during Phase 0 inspection. Registry metadata access required escalation and npm's default user cache was inaccessible; install uses the repository-local `.npm-cache` directory.
