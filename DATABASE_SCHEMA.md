# Database Schema

## Conventions

- MySQL 8 database name: `aqiqah`. UTF-8 (`utf8mb4`) and UTC timestamps; convert for display at the edge.
- Sequelize models mirror explicit migrations. No `sync({ alter: true })` in production. Migrations are reviewed, versioned, and reversible where practical.
- BIGINT auto-increment primary keys for internal entities. Public references/tokens are separate random values and must not expose sequential IDs.
- For money, prefer integer rupiah (`BIGINT`) after rounding/tax policy is confirmed; use `DECIMAL` if sub-rupiah precision is legitimately required. Never use FLOAT/DOUBLE for money. Store currency explicitly if multi-currency is ever enabled.
- Add foreign keys and indexes for ownership and lookup. Define deletion behavior deliberately; prefer archival/soft deletion for catalog and staff, and preserve financial/order history.
- Use transactions and unique constraints for critical invariants. Retention and anonymization policies remain open decisions.

## Core entities

| Entity | Key fields and constraints |
|---|---|
| `roles` | Unique code; display/config fields; timestamps; soft deletion only if role retirement requires it. Seed system codes only. |
| `permissions` | Unique code and description. |
| `role_permissions` | Role/permission pair with FK and composite unique. |
| `users` | Unique normalized email/username as chosen; password hash; display name; active/locked state; timestamps; optional soft delete. No plaintext passwords. |
| `user_roles` | User/role pair, unique, assigned actor/time where audit requires it. |
| `customers` | Name/email/phone as provided, normalized search forms where needed; minimize and restrict. Guest checkout needs no user row. |
| `customer_addresses` | Customer association, label/address fields, created time, optional soft delete. Orders carry an address snapshot. |
| `categories` | Stable unique code, state/sort order, timestamps/archive. |
| `category_translations` | Category ID, locale (`id`/`en`), name/slug/description; unique `(category_id, locale)`, localized slug index. |
| `products` | Category, stable code, publication/availability state, base price, currency, timestamps/archive. Exact numeric type only. |
| `product_translations` | Product ID, locale, localized name/slug/description/specification; unique pair and locale/slug lookup. |
| `product_images` | Product, asset key or approved URL, localized alt text as needed, ordering, visibility. Not payment evidence. |
| `product_options` | Product, stable code, input type, required flag, rules/configuration, active/order. |
| `product_option_values` | Option, stable code, localized label mechanism, exact price delta, active/order. |
| `orders` | Unique public number, customer reference nullable, contact/fulfillment/address snapshots, order status, currency, subtotal/fees/total exact amounts, hashed tracking token, timestamps. Index status/time and token digest. |
| `order_items` | Order, nullable source product reference, immutable product code/name/specification, unit price, quantity, subtotal. Catalog edits cannot alter it. |
| `order_item_options` | Item, option/value code and name snapshot, exact price delta/quantity effects. |
| `order_status_histories` | Order, previous/new status, actor nullable for system, note, time; append-only behavior. |
| `bank_accounts` | Configurable display holder/bank/account, active flag, instructions, timestamps/archive. Restrict output; audit changes; no real-looking seeds. |
| `payments` | Order, unique public reference, kind (deposit/settlement/refund as finalized), amount, currency, status, method, private evidence key, submitted/reviewed actor/time, rejection reason, idempotency key, timestamps. Index order/status. Refund remains a traceable typed record. |
| `receipts` | Payment unique FK (one receipt per verified payment), unique receipt number, opaque unique verification token digest, issued/revoked times, issuer/business snapshot, timestamps. |
| `reviews` | Order, minimized customer reference, rating, content, moderation status, moderator/time, timestamps; unique policy per eligible order. |
| `business_settings` | Unique key, localized/config payload or typed columns, public/private classification, updated actor/time. Never expose secret/private fields publicly. |
| `notifications` | Recipient/role, type, localized payload/reference, read time, created time; avoid sensitive duplication. |
| `audit_logs` | Actor, action, entity type/id, time, safe metadata, correlation ID. Exclude credentials, tokens, evidence, and unnecessary PII. Append-only permissions. |

Justified additions may include staff assignments, delivery schedules, asset/option translation tables, idempotency records, sessions/refresh tokens, and notification delivery attempts.

## State integrity

Order statuses: `submitted`, `awaiting_confirmation`, `confirmed`, `preparing`, `ready`, `out_for_delivery`, `completed`, `cancelled`. Payment statuses: `pending`, `submitted`, `verified`, `rejected`, `expired`, `refunded`. They are independent state machines; valid transitions and actor permissions are enforced in a service and recorded in history.

For payment decisions, use a transaction with row locking, compare amount with outstanding balance, write decision/audit/receipt atomically, and enforce unique receipt `payment_id`. Concurrent duplicate approvals must return an existing result or conflict, never issue a second receipt. Refunds reference an original verified payment and preserve it.

## Migration and seed policy

- Create migrations only as implementation phases are reached; no speculative full schema in Phase 0.
- Test up/down migrations against disposable MySQL. Irreversible changes require a documented forward recovery plan, backup, and approval.
- Development seeds may contain clearly marked demonstration catalog entries, never real customers, credentials, bank details, prices, or testimonials. Production owner bootstrap uses a one-time secure process, never a known-password seed.
- Backup frequency, retention, encryption, restore targets, and responsible operator are unresolved and required before production.
