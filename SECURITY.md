# Security

## Current status

Phase 0 only. The inspected workspace has no application, database, authentication, storage, or deployment configuration, so no controls are implemented or verified. This document is a baseline and release checklist, not a compliance claim.

## Data classification

- **Public:** published catalog/content, public business settings, moderated reviews, minimal receipt authenticity result.
- **Personal/confidential:** customer identity/contact, delivery address, order history, staff identity, operational notes.
- **Financial restricted:** bank details, payment submissions, finance decisions, receipts, refunds.
- **Secrets/restricted:** passwords, signing keys, DB/storage credentials, raw tracking/session tokens, payment evidence.

Apply least privilege, minimize collection, avoid sensitive logs, and define retention/deletion before real data. Payment evidence and private receipts must never be publicly hosted.

## Required controls before real use

### Identity and authorization

- Hash staff passwords with a current memory-hard configuration and unique salts. Never log or return hashes.
- Use secure HttpOnly cookies, Secure in production, SameSite policy, short session lifetime, revocation/rotation, brute-force throttling, safe recovery, and generic login failures.
- Enforce role/permission checks server-side per operation and record. Finance approval/refund and user/role management are privileged, audited actions.
- Add CSRF protections to cookie mutations and explicit CORS/origin allowlists.
- Public tracking uses high-entropy credentials stored as digests, independently rate-limited, scoped to one order, and absent from URLs/logs/referrers.

### Input, database, and API

- Validate params/query/body/header/file metadata at the boundary. Use parameterized Sequelize operations and restricted query patterns.
- Set request body, upload, timeout, pagination, and rate limits. Apply security headers and output encoding; avoid unsafe HTML rendering.
- Centralize error mapping with request IDs. Production responses disclose no stack traces, SQL, secrets, or internal paths.
- Use transactions and DB constraints for order/payment/receipt integrity. Restrict DB accounts by environment; use encrypted connections when required.

### Files and payments

- Keep proof files private with generated keys, strict MIME/signature allowlists, size limits, malware/content scanning where available, and authorization on every read. Never trust filename or browser MIME alone.
- Reject executable content and unreviewed SVG/HTML uploads. Strip metadata when appropriate.
- Uploading proof never verifies a transfer. Verification is finance-only, logged, balance-checked, concurrency-safe, and idempotent. Receipts are issued only on verified payments and contain a non-PII verification token.
- Keep bank settings restricted and audit changes. No gateway or bank integration without explicit approval.

### Operations and response

- Store secrets in environment/managed secret storage; `.env.example` contains placeholders only and local secret files are ignored. Rotate compromised credentials.
- Use HTTPS in production, secure headers, patched supported runtimes, and pinned/reviewed lockfile dependencies.
- Define encrypted backups, separate access, recovery objectives, restore drills, retention, monitoring, incident contacts, and access revocation before launch.
- Minimize audit data and redact PII. Protect audit integrity and restrict access; establish retention and incident response.
- Threat-model guest checkout/tracking, account takeover, evidence access, privilege escalation, duplicate approvals, and abuse/DoS before their phases ship.

## Security test gates

Automated tests must demonstrate authentication and role boundaries, CSRF/origin policy, rate limits, validation, no cross-order tracking access, no PII leakage from public projections/logs, private evidence authorization, payment approval authorization/concurrency, duplicate receipt prevention, and safe errors. Perform dependency/build checks and configuration review before production. No security test has run because there is no application code.
