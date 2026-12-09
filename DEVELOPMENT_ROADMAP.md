# Development Roadmap

## Phase 0: Discovery and documentation - current

**Findings:** Workspace contains only Git metadata; no commits, remotes, application files, dependencies, DB/environment settings, or deployment configuration. Node v22.18.0 and Docker Compose v5.0.1 are installed. The `npm` PowerShell shim fails because it references a missing global `npm-cli.js`; invoking `C:\Program Files\nodejs\npm.cmd` reports npm 10.9.3. Compose version ran with a denied Docker config warning. No database or container startup was attempted.

**Deliverables:** product requirements, architecture, logical schema, API outline, design system, security baseline, roadmap. Phase 0 does not scaffold Phase 1 or install dependencies.

## Phase 1: Foundation

**Objective:** Establish independently runnable web/API workspaces, migration discipline, configuration, validation/logging/error conventions, and reproducible local services.

**Work:** verify Node Active LTS and stable compatible packages from official docs; repair or consistently invoke npm; add workspaces and lockfile; create JavaScript-only Next App Router and Fastify apps plus minimal shared package; introduce Sequelize config, MySQL `aqiqah`, explicit initial reversible migration and safe dev seeds; add `.env.example`, ignore rules, Compose health-checked MySQL, health endpoints, structured/redacted logs, centralized validation/errors, and setup instructions.

**Exit tests:** clean install/lockfile; lint/unit tests; API live/readiness tests; migration up/down against disposable MySQL; no secret committed; Next production build; Compose startup/health where Docker permissions permit. No destructive production DB operations.

## Phase 2: Design system

**Objective:** Implement accessible design tokens, typography, responsive shell/navigation and reusable components/states in localized foundations.

**Exit tests:** component/unit checks; contrast, keyboard, reduced-motion, locale, and narrow viewport visual QA; lint/build.

## Phase 3: Public website

**Objective:** Deliver bilingual, server-rendered institutional/service/catalog entry pages with only configured or explicitly labeled demo content, metadata, sitemap/robots/canonical strategy, and optimized media.

**Exit tests:** locale route and metadata tests, fallback/not-found states, responsive browser tests, and no fabricated claims.

## Phase 4: Customer commerce

**Objective:** Dynamic catalog/options, server-side pricing, guest cart/checkout, and private customer/fulfillment snapshots.

**Exit tests:** pricing tampering, availability, totals, idempotency, address/contact privacy, mobile checkout, and historical snapshot integrity.

## Phase 5: Transaction engine

**Objective:** Order lifecycle/history, secure tracking, manual payment submission/review, receipt generation/verification, and review eligibility.

**Exit tests:** transitions, authorization, tracking privacy/rate limits, evidence isolation, payment concurrency/idempotency, one receipt per verified payment, PDF/QR privacy, review eligibility.

## Phase 6: Admin operations

**Objective:** Configure products/settings; manage customers, orders, payments, operations, reviews, and staff with API permissions and audit records.

**Exit tests:** role matrix and API tests, operational workflows, export access controls, accessibility, and responsive tables/forms.

## Phase 7: Business intelligence

**Objective:** Accurate reports, filters, internal notifications, and only justified background/realtime processing.

**Exit tests:** aggregate reconciliation against fixture ledgers; clear gross/received/refund/outstanding definitions; export authorization; notification failure handling. Add Redis/BullMQ/Socket.IO only for a specific need.

## Phase 8: Production readiness

**Objective:** Security/performance review, deployment, monitoring, backup/restore proof, migration/release procedure, and final end-to-end validation.

**Exit tests:** production build/config review, TLS/deployment checks, backup restore drill, security tests, critical Playwright paths, runbooks, incident ownership, and sign-off on business identity/policies.

## Phase gating and unresolved decisions

Do not call a phase complete until its tests and review are reported. A visual-only screen does not satisfy a business feature. Phase 0 documents are ready for review; Phase 1 has not started.

Decisions needed before relevant phases: legal business identity/logo; contact/address/domain/service area; approved products/prices/options/images/capacity; fees/tax/IDR rounding; delivery, pickup, scheduling, cancellation/refund, and payment policies; finance approvers/permissions; receipt legal fields; retention/deletion; storage/deployment/backup/monitoring providers and owners. Provisional defaults: guest checkout, Indonesian default, no gateway, no external messaging, no public evidence, no real-data seeds, all business content configurable.
