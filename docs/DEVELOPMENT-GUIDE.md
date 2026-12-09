# Development Guide

## Phase boundary

The repository is currently limited to Phase 1 Foundation & Infrastructure. Do not add Phase 2 design-system components, navigation systems, commerce workflows, admin screens, or business catalog data until Phase 1 is reviewed and approved.

## Toolchain

- Node.js 22.18.x
- npm 10.9.x or 11.x; the lockfile is generated with npm 11.6.0
- JavaScript ES Modules only
- Next.js App Router and next-intl for the web workspace
- Fastify and Sequelize 6 for the API workspace
- MySQL 8.4 locally through Docker Compose when Docker is available

## Workspace commands

```powershell
npm install
npm run lint
npm test
npm run build
npm run dev:api
npm run dev:web
```

Use `C:\Program Files\nodejs\npm.cmd` if the PowerShell `npm` shim resolves to a missing global npm installation. The project `.npmrc` keeps the npm cache inside `.npm-cache`; that directory is ignored by Git.

## API conventions

The API is under `apps/api/src` and exposes only foundation health endpoints at `/api/v1/health/live` and `/api/v1/health/ready`. Keep route registration, validation, services, repositories, and config separated as modules are added in later phases. Errors use a request-correlated `{error:{code,message,requestId}}` envelope. Do not log credentials, tokens, payment evidence, or unnecessary personal data.

## Database conventions

Database name is always `aqiqah`. Use Sequelize migrations for schema changes. Runtime never calls `sync`, `sync({alter:true})`, or `sync({force:true})`. `npm run db:migrate` applies pending migration files and records them in `SequelizeMeta`; `npm run db:migrate:status` only reads status. No rollback command is exposed by the project scripts to reduce accidental destructive operations. Never run migration or seed commands against an unknown existing database without reviewing the target and backup/recovery plan.

## Frontend conventions

The web workspace uses Server Components by default, localized `/id` and `/en` routing, CSS Modules, and CSS custom properties. The current page is only a technical shell. It must not be treated as the completed public website or a source of business facts.

## Change review checklist

- Confirm the change is in the current phase.
- Inspect existing files before editing.
- Keep secrets and `.env` files out of Git.
- Do not add TypeScript or Tailwind.
- Add or update tests before declaring behavior complete.
- Run lint, tests, and the affected build.
- Document environment limitations and unresolved assumptions.
