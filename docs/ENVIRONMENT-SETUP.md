# Environment Setup

## Local configuration

Copy `.env.example` to `.env` and replace the local-only password placeholders. `.env` is ignored and must never be committed.

Required database settings:

```text
DATABASE_NAME=aqiqah
DATABASE_USER=aqiqah_app
DATABASE_PASSWORD=<local-only-password>
DATABASE_HOST=127.0.0.1
DATABASE_PORT=3306
```

The API refuses a database name other than `aqiqah`. Production also requires `AUTH_COOKIE_SECRET`; a placeholder must not be used for an authenticated deployment.

## Docker Compose

Start only this project's services with:

```powershell
docker compose up --build
```

The Compose file defines a namespaced MySQL service, API, and web service with a named local volume `mysql-data` and health checks. It does not automatically run migrations. It does not use host service discovery or modify other projects' containers. Do not run it while another service already owns the configured host ports unless you intentionally choose different local ports in `.env`.

## Manual MySQL

If MySQL is already available, configure `.env` to point at that server only after confirming the database/user and backup policy. The API and migration runner use the configured credentials. No migration has been run against an existing server by this setup process.

## Runtime troubleshooting

- If `npm` PowerShell fails with a missing `npm-cli.js`, call `C:\Program Files\nodejs\npm.cmd` directly.
- If npm cannot write its user cache, use the repository `.npm-cache` configured by `.npmrc`.
- If Docker health checks fail, verify Docker Desktop is running and that ports are free. Do not delete volumes to troubleshoot.
- A liveness success does not prove database connectivity; use readiness and migration status for that.
