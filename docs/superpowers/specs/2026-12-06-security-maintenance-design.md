# Reaper Mail Security Maintenance Design

## Scope

Remediate deployment blockers across sibling repositories:

- Frontend: `C:\WORK\Projects\Web_Apps\reaper-mail`
- Backend: `C:\WORK\Projects\Web_Apps\temp-mail`

The mailbox remains public and unauthenticated. Account ownership, saved mailboxes, and locked messages are future work requiring a separate API and data-model design.

## Frontend

Upgrade compatible dependency releases:

- Vue 3.5.47
- Vite 8.4.1
- `@vitejs/plugin-vue` 6.1.1
- Tailwind CSS 4.3.5
- `@tailwindcss/vite` 4.3.5

Keep the current visual implementation unchanged. Any generated CSS or browser behavior difference is a regression unless required by a security patch.

Frontend completion gates:

- `npm audit` has no high or critical findings
- unit tests pass
- production build passes
- browser smoke and mocked feature flows pass
- desktop/mobile have no overflow or console errors
- dark/light themes and five languages remain functional
- motion and reduced-motion regression tests pass
- antislop detector and zoom gate pass

## Backend dependencies

Upgrade within existing majors where possible:

- Hono 4.13.23
- Zod 4.6.7
- `@hono/zod-openapi` 1.6.4
- `@hono/zod-validator` 0.7.6
- `@hono/swagger-ui` 0.5.3
- `@scalar/hono-api-reference` 0.9.48
- Postal Mime 2.7.6
- Wrangler 4.171.0
- compatible development-tool updates

Do not take major upgrades such as Postal Mime 4, Scalar 0.12, CUID2 3, TypeScript 7, or Knip 6 in this remediation.

## Backend type safety

- Add Bun test types or a test-specific TypeScript configuration.
- Remove the invalid `KVNamespace` import from `cloudflare-info/reporter.ts` because the utility does not use it.
- Replace explicit `any` database rows with typed D1 row interfaces.
- Keep Worker runtime bindings generated from `worker-configuration.d.ts`.

Backend completion gates:

- Bun tests pass
- Biome lint passes
- TypeScript passes
- dependency audit has no high or critical findings relevant to the deployed Worker or build tooling
- Wrangler dry-run passes

## R2 attachment lifecycle

Current delete operations remove D1 email records without deleting R2 objects. D1 cascade cannot delete R2 data.

Required lifecycle:

1. Query target email IDs before deletion.
2. For every email ID, list and delete all R2 objects under `attachments/{emailId}/`.
3. Only after all R2 cleanup succeeds, delete D1 email rows.
4. Return an error when R2 cleanup fails so callers do not receive false success.

Apply this to:

- delete one email
- delete all emails for one recipient
- scheduled retention cleanup

Single-attachment deletion keeps its existing R2-first, D1-second order.

Scheduled cleanup must query expired email IDs, clean R2, then delete expired D1 rows. A failed R2 cleanup causes the scheduled invocation to fail and retry later rather than orphaning data.

Tests use fake D1/R2 adapters and assert:

- no-attachment success
- one/multiple object cleanup
- R2 failure prevents D1 deletion
- delete-one order
- delete-recipient order
- scheduled cleanup order

## Security boundaries

- Public unauthenticated mailbox behavior remains intentional and documented.
- CORS behavior remains compatible with the public frontend.
- No new secrets are introduced.
- Telegram forwarding is out of scope.
- HTML email sandboxing remains frontend-controlled.

## Rollout

1. Upgrade and verify frontend locally. Do not deploy Pages.
2. Upgrade backend and implement R2 lifecycle fixes with tests.
3. Run backend audit, lint, typecheck, and dry-run.
4. Deploy Worker only after all backend gates pass.
5. Verify production health, domains, OpenAPI, and deletion behavior using non-production test addresses.
6. Keep both repos uncommitted unless explicitly asked to commit.
