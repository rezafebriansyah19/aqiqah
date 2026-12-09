# Product Requirements

## Purpose and scope

LET'S KLIK AQIQAH.ID is a configurable bilingual commerce and operations platform for Aqiqah, Qurban, and catering services. It supports public discovery, guest checkout, manual bank-transfer payments, order fulfillment, and staff operations. SIDQAVEN is the development agency, not the business owner.

The first release is a responsive website. A PWA, payment gateway, WhatsApp provider, Redis-backed jobs, real-time sockets, and object-storage integration are not assumed for the first release unless an implementation phase requires and approves them.

## Users and access

- Public visitor: browse published pages and catalog without registering.
- Customer: submit an order, provide delivery/contact details, submit payment evidence, track an order through an unguessable token, and review an eligible completed order.
- Owner/admin: configure business settings, catalog, users, and operations.
- Finance: inspect payment submissions and record verification, rejection, or refund actions.
- Operations staff: process authorized order and fulfillment transitions and record operational notes.

Staff roles and permissions are enforced by the API, not only by the interface. Fine-grained permissions must be configurable or explicitly mapped before staff workflows ship.

## Functional requirements

### Public and localized experience

- Provide localized routes under `/id` and `/en`, with Indonesian as the default language.
- Provide localized public landing, institution/about, service, catalog, product detail, contact, and review views. Only published and configured business information is presented as fact.
- Allow language switching without losing the current route where a translation exists; otherwise fall back to the equivalent localized landing or a documented not-found experience.
- Use localized metadata and structured data only for verified/configured information.

### Catalog and configuration

- Staff can create, publish, archive, translate, categorize, and configure products, images, availability, price, and typed options through the admin interface.
- Product options support configurable choices and quantity/count inputs where justified. Examples in the brief are possibilities, not approved offerings.
- The server calculates line totals and order totals from current product configuration. Clients submit product/option identifiers and quantities, never authoritative prices or totals.
- At order submission, persist immutable snapshots of product identity, name, specification, selected options, unit price, quantity, and subtotal.

### Guest commerce and order lifecycle

- Customers can build a multi-item cart, submit contact details, select an enabled delivery or pickup mode, and provide order-specific fulfillment details without an account.
- The API returns a unique public order reference and a cryptographically random tracking token. Store only a token digest where practical; never expose internal IDs or full customer records through public tracking.
- Tracking responses contain only the minimum status/timeline and next-step information needed by the customer. Rate-limit token lookup and payment-evidence upload.
- Order and payment states are separate. Invalid transitions are rejected and authorized changes are recorded in history with actor, time, prior/new status, and optional note.
- Reviews are accepted only for eligible completed orders, with abuse controls and moderation before publication.

### Manual payments and receipts

- Display only active bank instructions configured by an authorized staff member. Do not ship real bank details in seed data.
- A customer can submit one or more payment records and private evidence files. Upload is a submission, not proof of successful transfer.
- Only authorized finance users can verify or reject a payment. Rejections require a reason. Partial payments, settlement, and refund records retain their own history.
- A verified payment creates at most one receipt, transactionally and idempotently. A receipt is not created for pending/rejected evidence.
- Receipts are downloadable PDFs and have an opaque verification identifier/QR that reveals no customer personal data. The verification endpoint returns authenticity/status only, not private order details.

### Administration and reporting

- Admin workflows cover products/categories/translations, business settings, customers and order history with access controls, orders/status histories, payment review, reviews/moderation, staff/roles, and operational schedules/notes as the corresponding modules are implemented.
- Dashboard/reporting figures come from database queries, distinguish gross order value, verified receipts/cash received, refunds, and outstanding balances, and exclude unverified payments from received revenue.
- Reports support date and applicable status/category filters. Exports must enforce the same authorization and privacy rules as on-screen reports.
- Internal notifications are persisted and permission-scoped. External delivery is not reported as sent unless an actual provider is configured and confirms it.

## Non-functional requirements

- JavaScript only; Next.js App Router frontend, Fastify versioned REST API, MySQL database `aqiqah`, Sequelize migrations, npm workspaces, CSS Modules and CSS custom properties.
- Responsive, accessible, bilingual UI; semantic markup, keyboard operation, visible focus, reduced-motion support, and no horizontal overflow at supported viewport sizes.
- API validation, centralized error handling, authentication/authorization for staff, secure password hashing, CSRF protections appropriate to cookie auth, rate limits, private evidence storage, audit logging, and secrets only in environment/secret stores.
- Database changes use reviewed, reversible migrations where practical. No production schema sync/alter and no destructive migration without explicit approval and backup/recovery planning.
- Critical business rules have automated unit/integration coverage. Production claims are gated on migrations, authorization/privacy checks, build, and end-to-end workflow validation.

## Acceptance gates for first release

- Public pages show no invented company address, contact details, bank account, product, price, testimonial, policy, or operational capability.
- An authorized admin can configure at least one product and its localized content/options without source changes; unavailable/unpublished products cannot be ordered.
- Server-side pricing and transactional order creation are tested for tampering, concurrent availability changes, and historical snapshot integrity.
- A guest can create an order, receive a usable tracking reference, and retrieve only privacy-minimized tracking information.
- A payment submission remains unverified until finance approval. Approval is authorization-checked, idempotent, audited, and yields one receipt; rejection records a reason.
- Every exposed staff operation has API role/permission tests. Responsive public and critical transaction flows pass browser tests.
- Deployment secrets, storage privacy, backup/restore procedure, migration procedure, and operational ownership are documented before production.

## Configurable placeholders and open decisions

No confirmed business identity details or approved catalog were supplied. Configure these in business settings/admin rather than hardcoding them: logo, legal/authorized business name and identity, address/service area, phone/WhatsApp, email, social accounts, domain/canonical host, bank accounts, business copy/policies, delivery/pickup rules, product catalog/specifications/prices, tax/fee rules, schedule/capacity, and receipt wording.

Before financial workflows are finalized, the business must decide tax/fee treatment, deposit/settlement rules, refund policy, payment expiry, rounding/currency policy (assume IDR with integer rupiah storage/display until confirmed), receipt legal fields, and who may verify/refund. Before fulfillment is finalized, confirm service areas, delivery charges, scheduling/capacity rules, cancellations, and pickup details. Define retention/deletion requirements and customer support/escalation ownership before collecting real personal data.

## Explicit exclusions until approved

No customer accounts for the initial release; no payment gateway; no claim of automated bank verification; no WhatsApp sending without a real provider; no PWA commitment; no invented live testimonials or business metrics; no public access to payment evidence or full customer data.
