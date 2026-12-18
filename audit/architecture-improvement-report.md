# Architecture Improvement Report

Status: partially verified

## Scope

This report records the implemented folder and architecture improvements following the architecture audit. Existing demo behavior, routing behavior, domain rules, and in-memory state were preserved except for the root route, which now redirects to the store dashboard instead of displaying the out-of-scope authentication preview.

## Changed

### Route ownership

- Replaced the root authentication preview with a redirect from `/` to `/dashboard` in [app/page.tsx](../app/page.tsx).
- Preserved all `/dashboard`, `/products`, `/inventory`, `/sell`, and `/history` routes.
- No authentication, persistence, account, or backend functionality was added.

### Feature shell ownership

- Moved [app-shell.tsx](../features/store-manager/components/app-shell.tsx) from `app/components/` into the store-manager feature.
- Updated [layout.tsx](<../app/(manager)/layout.tsx>) to import the feature-owned shell.

### Shared UI ownership

- Moved [confirm-dialog.tsx](../components/ui/confirm-dialog.tsx) from `app/components/` into `components/ui/`.
- Updated all store-manager dialog consumers to use the shared UI import.
- Added a documented ESLint boundary in [eslint.config.mjs](../eslint.config.mjs) that prevents business-agnostic `components/` code from importing feature code.

### Domain utility ownership

- Added [ids.ts](../features/store-manager/domain/ids.ts) and moved entity-ID generation out of React context.
- Added [input.ts](../features/store-manager/domain/input.ts) for safe whole-number parsing.
- Updated checkout, inventory, and product-form components to use the shared input parsing helpers.
- Removed the unused `StoreRepository` interface from [in-memory-repository.ts](../features/store-manager/data/in-memory-repository.ts); the in-memory implementation remains a single implementation.

### Verification coverage

- Added whole-number input tests to [operations.test.mts](../features/store-manager/domain/operations.test.mts).
- Updated [README.md](../README.md) with the project structure and verified commands.
- Updated [repository-audit.md](./repository-audit.md) so it no longer reports the old `app/components/` structure.

## Verified

Real commands and results:

- `npm run lint`: passed.
- `npm run test:domain`: passed, 7 tests, 0 failures.
- `npm run build`: passed; Next.js compiled successfully and generated all application routes.

Static checks also confirmed:

- No TypeScript or TSX file imports `@/app/components`.
- No TypeScript or TSX file references the old whole-number or quantity parsing helpers.
- The old `app/components/` tree no longer exists.

## Assumptions

- ASSUMED (D-01 through D-16): no open decision was changed or approved.
- ASSUMED: redirecting `/` to `/dashboard` is the expected store-manager entry point for this prototype.
- No persistence, authentication, backend service, new package, or out-of-scope feature was implemented.

## Remaining Architecture Work

The 728-line domain transition module was not mechanically split in this pass. Splitting it into product, inventory, cart, sale, and reversal modules is a real separate change with a high refactoring risk. It should be the next approved domain-architecture increment.

Large screen components were not split extensively. Repeated ID and input parsing were centralized, but full extraction of checkout, form, inventory, and payment subcomponents was deferred to avoid behavior-preserving UI churn.

Browser/E2E coverage was not added because no browser test dependency or framework is currently approved.

## Agent and Skills Synchronization

### Directly affected project instructions

The following protected or supporting files contain stale structure references:

- [.github/copilot-instructions.md](../.github/copilot-instructions.md): still describes `app/components/` as shared app shell/dialog UI.
- [sarisari-domain-rules.proposed.md](../shared/app-plan/sarisari-domain-rules.proposed.md): still lists `app/components/app-shell.tsx` as a disclosure implementation location.
- [repository-audit.md](./repository-audit.md): updated to reflect the new shared UI and store-shell locations.

No skill or instruction file was changed because `.github/copilot-instructions.md`, `.agent/skills/**`, and `shared/app-plan/**` are protected paths.

### Skills reviewed

- `project-structure-architect`: no project-specific skill instructions required changes; the moved ownership matches its feature/shared placement rules.
- `nextjs-app-router`: no runtime instruction required changes; the route entry, layout, and client boundaries remain valid.
- `react-engineering`: no project-specific skill instructions required changes; provider ownership and component boundaries remain coherent.
- `typescript-engineering`: no project-specific skill instructions required changes; strict types and existing validation behavior remain unchanged.
- `frontend-testing`: no skill file change; the existing Node domain-test runner was used instead of adding an unapproved framework.
- `software-testing-engineering`: no skill file change; no cross-layer persistence or backend boundary was introduced.
- `dependency-governance`: no skill file change; no dependencies were added.

No unrelated agents or skills were modified.

## Blocked

`BLOCKED: human approval is required to edit protected project instructions and canonical documents.`

File/decision:

- `.github/copilot-instructions.md`
- `.agent/skills/**`
- `shared/app-plan/sarisari-domain-rules.proposed.md`

Why: these paths are protected and require human edits.

Not done: synchronization edits to stale protected paths. Proposed values are recorded above.

`BLOCKED: approval is required for an E2E browser-test dependency.`

File/decision: no package manifest change was made.

Why: dependency changes require explicit approval under the project rules.

Not done: component/browser/E2E test implementation.

## Next

One approved next increment: split the store transition core into aggregate-owned domain modules, with behavior-preserving domain tests before and after the move.
