# API Specification

## Contract conventions

- Base path: `/api/v1`; JSON REST for application data. Localized human-readable content is selected by `Accept-Language` or an explicit locale parameter, with `id` default and deterministic fallback.
- Validate request params, query, body, and headers at the boundary. Reject unknown/invalid fields where appropriate. Money uses the finalized exact representation (integer rupiah is provisional); never accept client totals as authoritative.
- Consistent errors: `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "requestId": "...", "details": [] } }`. Do not expose stack traces, SQL, secrets, or private entity data.
- Paginate staff collections with bounded limits, stable ordering, and authorization. Generate OpenAPI from API schemas; never include secrets or private-data examples.

## Initial system endpoints (Phase 1)

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health/live` | Process liveness only. |
| `GET` | `/health/ready` | Readiness including configured DB connectivity; safe status only. |
| `GET` | `/openapi.json` | Versioned API contract, subject to deployment policy. |

Health endpoints never return environment values or credentials.

## Planned resource surface by phase

### Public content and catalog

- `GET /public/settings` returns only explicitly public business settings and contact channels.
- `GET /categories`, `GET /products`, and `GET /products/:slug` return published localized catalog projections with availability, configured price, and option definitions.
- `GET /reviews` returns only published, moderated reviews.
- `POST /contact` is added only with validated fields, abuse protection, and a defined recipient workflow.

### Guest commerce and tracking

- `POST /orders` accepts contact snapshot, fulfillment selection/details, line product/option identifiers, quantities, and an idempotency key. It does not accept trusted prices. Response contains order reference, configured next-step instructions, and the raw high-entropy tracking token once.
- `GET /orders/track` accepts the token in a protected request channel (prefer authorization header or carefully redacted body; never query strings or logs) and returns a minimal status/timeline/amount-due projection. Apply strict rate limits; no customer address or full contact details.
- `POST /orders/:publicReference/payments` submits amount/method/evidence reference through a private upload flow; response remains unverified.
- `POST /orders/:publicReference/reviews` requires valid tracking capability and completed/eligible status; submissions remain unpublished until moderation.
- `GET /receipts/verify/:opaqueCode` returns authenticity, receipt/payment validity, and revocation state only.

Finalize tracking-token transport and private upload handshake with the selected reverse proxy/storage strategy so secrets are not placed in URLs or access logs.

### Staff authentication and administration

- `POST /auth/login`, `POST /auth/logout`, `GET /auth/session`, and `POST /auth/csrf` (if required) use secure cookies, throttling, and non-enumerating errors.
- Staff resources: `/admin/users`, `/admin/roles`, `/admin/products`, `/admin/categories`, `/admin/orders`, `/admin/payments`, `/admin/receipts`, `/admin/reviews`, `/admin/customers`, `/admin/settings`, `/admin/notifications`, and `/admin/reports`.
- Mutations require server permission checks, CSRF protection for cookie auth, validation, audit entries, and concurrency protection.
- `POST /admin/payments/:id/verify` and `/reject` require finance permission and idempotency/concurrency protection; rejection requires a reason. Verification cannot create more than one receipt.
- `PATCH /admin/orders/:id/status` accepts only allowed transitions and an optional note; actor identity comes from the authenticated session, never the body.

This is a contract outline, not implemented endpoints. Each module must publish exact schemas, status codes, permission matrix, and examples. Use opaque/public identifiers in public paths rather than sequential database IDs.

## Security and privacy rules

- Public endpoints expose published data only. Tracking, review, receipt verification, and uploads have separate throttles and minimal output schemas.
- Evidence is private; API authorizes every read/download and returns short-lived access only when needed. Never expose object keys as public URLs.
- Staff API validates permissions per request. UI hiding is not authorization.
- Cookie auth requires origin allowlisting, Secure/HttpOnly/SameSite settings, and CSRF control. CORS is explicit, not wildcard with credentials.
- Request IDs support troubleshooting. Logs redact tokens, passwords, evidence, full addresses, and unnecessary contact values.
- Use idempotency for order creation/payment decisions and database uniqueness as final duplicate protection.

## Verification requirements

For every route, test validation/malformed input, unauthenticated/unauthorized access, privacy projection, and database failure handling. Critical integration tests cover pricing tampering, order snapshots, token rate limits, payment verification races, duplicate receipt prevention, transition authorization, and receipt verification privacy.
