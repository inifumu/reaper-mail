# Reaper Mail Security Maintenance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove deploy-blocking dependency findings, restore backend type/lint gates, and ensure every email deletion cleans matching R2 attachment objects before D1 rows.

**Architecture:** Frontend and backend remain sibling repositories. Frontend receives compatible dependency upgrades with full visual/browser regression. Backend adds a tested attachment-lifecycle service that coordinates D1 queries and R2 cleanup, then routes and scheduled cleanup call that service before deleting email rows.

**Tech Stack:** Vue 3, Vite 8, Tailwind CSS 4, Vitest, Playwright, Bun, TypeScript, Hono, Zod, Cloudflare Workers, D1, R2, Wrangler.

**Spec:** `docs/superpowers/specs/2026-12-06-security-maintenance-design.md`

## Global Constraints

- Mailbox access remains public and unauthenticated.
- No frontend deployment.
- No commits or pushes.
- Backend production deploy occurs only after backend tests, lint, typecheck, audit, and dry-run pass.
- Do not take new major versions: Postal Mime 4, Scalar 0.12, CUID2 3, TypeScript 7, or Knip 6.
- Preserve frontend visual output and current API response envelopes.

---

### Task 1: Frontend Compatible Security Upgrade

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: existing frontend tests and browser harnesses.
- Produces: patched frontend dependency graph with no high/critical audit findings.

- [ ] Record current `npm audit --json`, exact package versions, test output, build hashes, and browser screenshots.
- [ ] Upgrade exact compatible packages: Vue 3.5.47, Vite 8.4.1, plugin-vue 6.1.1, Tailwind 4.3.5, and Tailwind Vite 4.3.5.
- [ ] Run `npm audit`, `npm test`, and `npm run build`.
- [ ] Run all browser regression scripts and antislop detector/zoom gate.
- [ ] Reject or pin any update that changes visual geometry, state behavior, or build compatibility.

### Task 2: Backend Compatible Dependency Upgrade

**Files:**
- Modify: `../temp-mail/package.json`
- Modify: `../temp-mail/bun.lock`

**Interfaces:**
- Produces the updated Hono/Zod/Scalar/Postal Mime/Wrangler dependency graph.

- [ ] Update dependencies within existing major ranges to the versions in the spec.
- [ ] Run Bun tests and Wrangler dry-run.
- [ ] Run `bun audit`; identify any remaining advisory by runtime relevance.
- [ ] Confirm `/openapi.json` builds with Zod OpenAPI 1.6.4.

### Task 3: Backend Typecheck and Lint Repair

**Files:**
- Modify: `../temp-mail/tsconfig.json`
- Modify: `../temp-mail/cloudflare-info/api.ts`
- Modify: `../temp-mail/cloudflare-info/reporter.ts`
- Modify: `../temp-mail/src/database/d1.ts`
- Modify: `../temp-mail/src/database/service.ts`
- Test: existing Bun tests and `bun run tsc`

**Interfaces:**
- Produces typed D1 row interfaces and complete TypeScript/Biome gates.

- [ ] Add Bun test types or separate test include configuration.
- [ ] Remove the unused invalid `KVNamespace` import.
- [ ] Define row types for email summary, email detail, attachment join, and count results.
- [ ] Replace eight explicit `any` usages with those types or `unknown` plus narrowing.
- [ ] Run `bun run lint`, `bun run format:check`, and `bun run tsc` until all pass.

### Task 4: R2 Cleanup Service Tests

**Files:**
- Create: `../temp-mail/src/services/emailDeletion.ts`
- Create: `../temp-mail/src/services/emailDeletion.test.ts`

**Interfaces:**
- Produces:
  - `deleteEmailWithAttachments(env, emailId)`
  - `deleteRecipientEmailsWithAttachments(env, emailAddress)`
  - `deleteExpiredEmailsWithAttachments(env, cutoffTimestamp)`
- Each result reports success, deleted email count, deleted object count, and error.

- [ ] Write fake D1/R2 tests for no attachments, multiple attachment objects, and R2 failure.
- [ ] Verify tests fail because service does not exist.
- [ ] Implement query IDs, R2 prefix list/delete, then D1 delete.
- [ ] Assert R2 failure prevents the D1 delete statement.
- [ ] Assert each target ID is cleaned once and deletion counts are returned.

### Task 5: Integrate R2 Cleanup Into Routes and Scheduler

**Files:**
- Modify: `../temp-mail/src/routes/emailRoutes.ts`
- Modify: `../temp-mail/src/handlers/scheduledHandler.ts`
- Modify: `../temp-mail/src/database/d1.ts`
- Test: `../temp-mail/src/services/emailDeletion.test.ts`

**Interfaces:**
- Consumes Task 4 service functions.
- Preserves existing HTTP response envelopes and status codes.

- [ ] Replace direct D1 delete-one route call with `deleteEmailWithAttachments`.
- [ ] Replace delete-recipient route call with `deleteRecipientEmailsWithAttachments`.
- [ ] Replace scheduled direct D1 cleanup with `deleteExpiredEmailsWithAttachments`.
- [ ] Map no-record results to existing 404 behavior.
- [ ] Map cleanup failures to 500 and leave D1 rows intact.
- [ ] Run tests, lint, typecheck, audit, and dry-run.

### Task 6: Production Backend Rollout

**Files:**
- No source changes unless verification exposes a defect.

**Interfaces:**
- Deploys a tested Worker version while preserving D1/R2 bindings and Email Routing.

- [ ] Confirm current R2/D1 attachment counts before deploy.
- [ ] Deploy Worker with current bindings.
- [ ] Verify `/health`, `/domains`, `/openapi.json`, and Email Routing status.
- [ ] Exercise delete-one/delete-recipient against a generated test mailbox with no production data.
- [ ] Verify R2 object count and D1 metadata count remain consistent.
- [ ] Record Worker version ID and final audit outputs.

### Task 7: Final Readiness Report

**Files:**
- No source changes.

**Interfaces:**
- Produces a deploy-readiness verdict for frontend and backend separately.

- [ ] Report frontend audit/test/build/browser results and explicitly state it was not deployed.
- [ ] Report backend audit/test/lint/typecheck/dry-run/production results.
- [ ] Report remaining non-blocking issues and future auth/Telegram work.
- [ ] Report both dirty working trees and recommend commit/remote hygiene without committing.
