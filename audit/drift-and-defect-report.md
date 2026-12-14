# Drift and Defect Report

## Inaccurate or stale statements

| Statement | Evidence | Finding |
|---|---|---|
| Live instructions claim no repository-specific status | The instructions contain no project facts | Not inaccurate; mostly generic, so project-specific guidance is missing |
| Implementation plan says app started from a Next.js sign-in preview | Live app now contains the implemented manager routes under `app/(manager)/` | Stale as scope/current-state text if read as current fact |
| "Dashboard has been built. Skills set is complete." in the pasted prompt | Repository evidence shows Dashboard implementation and 28 skill files | Dashboard: verified as implemented; skills: 28 installed but completeness/quality NOT VERIFIED |

## Repeated rules

The live instructions repeat generic engineering, testing, and critical-thinking guidance multiple times across sections. It does not duplicate a project business rule.

| Old section | Duplicate theme |
|---|---|
| `ENGINEERING RULES` and `CRITICAL THINKING` | Root-cause analysis, edge cases, no unnecessary complexity |
| `DYNAMIC WORKING MODES` and `FINAL PRINCIPLE` | Senior engineering behavior and independent judgment |
| `RESPONSE STYLE` and `CRITICAL THINKING` | Concision and structured explanation |

## Internal contradictions

- None found in the live file's own factual claims.
- It says "do not write code just because I ask" but has no approval gate, protected-path list, or domain-rule precedence. This is incomplete, not an internal contradiction.

## Generic content candidates for deletion

- Identity and personality prose: the agent platform should use the project rules, not a repeated persona.
- Dynamic working modes: useful in a chat persona, but generic and not mechanically actionable.
- Root-cause/edge-case/check-before-recommending prose: covered by normal engineering workflow.
- Response style: use a short report format instead.
- Final principle: generic and duplicative.

## Mechanically enforceable rule proposals

- ESLint/AST rule forbids browser persistence APIs in `app/` and `features/`: exact intent; syntax `verify against current docs`.
- CI/protected-path rule prevents changes to `shared/app-plan/**`, `.github/copilot-instructions.md`, `.agent/skills/**`, and the domain-rules document outside approved review.
- Test/CI gate requires `npm run test:domain`, `npm run lint`, and `npm run build`.
- Domain rule tests should use the Node test runner; no test framework dependency is proposed.
- A test guard should verify stock never becomes negative and sale/reversal transitions are state-atomic.

## Ambiguities

1. Approval gate: OPEN decisions do not have explicit increment-level go-ahead behavior in the draft prompt. The proposed rules define: one approved increment at a time; implement only increments whose dependencies are approved or explicitly assumption-labeled and non-protected.
2. Asia/Manila midnight: implementation uses `Intl.DateTimeFormat(..., timeZone: "Asia/Manila")` and date keys, but test coverage does not include explicit midnight UTC/Manila boundaries. `UNVERIFIED: edge semantics beyond one existing 16:30Z -> 2026-01-02 case`.
3. Duplicate sale submission: domain state empties `currentCheckoutId` after completion, so a second command is rejected; UI-level rapid submission behavior needs a browser test.
4. Price edit versus open cart: `cart.refresh-prices` exists and may refresh cart line price, while D-06 remains OPEN. Meaning must not be inferred or silently approved.
