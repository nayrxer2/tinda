# SariSari Manager: Implementation Plan

## Purpose

Break the UX flows into implementation increments with clear dependencies and
acceptance checks. This is a planning document only; it does not authorize
implementation or settle Product Owner decisions.

## Scope and current state

The UX flow describes a **mobile-first frontend prototype** with in-memory
sample data that resets on refresh. This plan uses that scope unless the
Product Owner changes it.

- The current app is a Next.js sign-in preview in `app/page.tsx`; the SariSari
  Manager screens and domain behavior have not been implemented yet.
- The project overview describes a broader product, including authentication,
  backend persistence, customers/utang, expenses, and reports. Those features
  are outside this prototype plan.
- The UX flow references a PRD, but the PRD is not present in the workspace.
- Decisions D-01 through D-16 in `sarisari-decisions-register.md` are OPEN.
  Their defaults are assumptions, not approved requirements.

**Recommended scope:** implement only the flows in `sarisari-ux-flows.md`.
Do not add a backend, authentication, persistence, or broader product features
without an explicit scope decision.

## Stage 0: Resolve scope and implementation gates

Before implementation:

1. Confirm whether the prototype replaces the current sign-in page or is
   available at a separate route.
2. Obtain the referenced PRD or explicitly confirm that the UX flow and
   decisions register are the interim sources of truth.
3. Review the OPEN decisions that affect upcoming work. Prioritize:
   - Checkout structure and creation timing: D-01, D-02, D-03, D-04.
   - Confirmation validation and price changes in an open cart: D-05, D-06.
   - History views and reversal history rows: D-09, D-10.
   - Checkout-to-sale relationship: D-14.
   - Approved UX additions and initial inventory movement: D-13, D-16.
4. Keep decisions in the decisions register; do not silently treat defaults as
   approved.

**Exit criteria:** route/scope decision is recorded, the PRD source-of-truth
gap is addressed, and decisions needed by the first implementation increments
are reviewed.

## Stage 1: Domain foundation and in-memory state

### Components

- **Domain types:** Product, Checkout, cart line, Sale, sale line, Reversal,
  and Inventory Movement.
- **Money utilities:** parse peso text into integer centavos; format values for
  display; never use floating-point arithmetic for authoritative calculations.
- **Domain operations:** product validation, stock adjustment, checkout
  validation/confirmation, checkout cancellation, and sale reversal.
- **In-memory data owner:** seed data and shared application state. Keep cart
  state above tab-level screens so it survives navigation, but do not persist
  it across refreshes.

### Acceptance checks

- Money input such as `12.5` is represented as 1,250 centavos and displayed as
  `₱12.50`.
- Stock cannot become negative through sale, adjustment, or reversal paths.
- A failed operation does not partially update records.
- Core business rules are testable without rendering React components.

## Stage 2: App shell and shared UI

### Components

- **Responsive navigation:** Dashboard, Products, Inventory, Sell, and History;
  bottom navigation on mobile and a left rail at tablet/desktop widths.
- **Shared status badge:** icon and text label in addition to color.
- **Shared form controls and feedback:** labeled inputs, inline validation,
  success notifications, empty states, blocked states, and confirmations.
- **Demo-data disclosure:** header chip on all screens and persistent banner on
  Dashboard, plus the first-run notice described in the UX flow.
- **Sell navigation state:** visible cart-line count with accessible text.

### Acceptance checks

- All five top-level destinations are reachable at supported widths.
- Current destination is clearly indicated and accessible.
- Demo-data disclosure remains understandable after the first-run notice is
  dismissed.
- Touch targets, focus indicators, and safe-area spacing meet the UX checklist.

## Stage 3: Products

### Components

- **Product list:** active and inactive products, empty state, and add action.
- **Product detail:** product information, status, edit action, and read-only
  stock link to Inventory.
- **Product form:** add/edit fields, validation, unit suggestions, optional
  image placeholder, dirty-form discard confirmation, and save feedback.
- **Status controls:** deactivation confirmation and reactivation feedback.

### Rules and acceptance checks

- New products are Active; required numeric fields follow the UX flow's
  whole-number and positive-price rules.
- Stock is not editable in Product Management.
- Price edits do not change historical sale prices.
- Initial stock writes an Initial stock movement only when stock is greater
  than zero, if D-16 is approved.
- Duplicate-name behavior and threshold default follow the resolved decisions
  D-07 and D-08.

## Stage 4: Inventory

### Components

- **Stock list:** stock quantity, selling unit, status, and low-stock behavior.
- **Low-stock entry state:** Dashboard shortcut opens the list scoped to
  low-stock products, with a clear way to show all products.
- **Adjust-stock sheet:** Add/Remove choice, positive whole-number quantity,
  reason chips/free text, live stock preview, validation, and confirmation.
- **Movement history:** newest-first list showing movement type, quantity
  change, stock after, reason/source, and time; sale/reversal entries link to
  their transaction where applicable.

### Rules and acceptance checks

- Adjustments require a positive whole number and non-empty reason.
- Removal cannot exceed available stock.
- Every successful adjustment updates stock and creates a movement with the
  resulting stock.
- Inactive products remain visible and adjustable, but do not receive a
  Low-stock badge.

## Stage 5: Sell and checkout

### Components

- **Product picker:** active products, search, price and stock details, and
  visible but unselectable out-of-stock products.
- **Cart:** merged product lines, quantity controls, explicit remove action,
  live stock hints, line totals, sticky total, and invalid-line recovery.
- **Payment:** total, cash input, quick-amount controls if D-13 is approved,
  live change/shortfall, and back navigation that preserves the cart.
- **Cancel checkout confirmation:** explicit cancellation with consequence
  stated; no checkout record for an empty cart.
- **Sale confirmation:** immediate double-submit protection, final validation,
  successful-sale summary, and actions to begin another sale or view details.

### Rules and acceptance checks

- Checkout records are created at the approved point, not just because Sell
  was opened.
- Duplicate additions merge and validate the combined quantity.
- Invalid quantity, inactive product, insufficient stock, or insufficient cash
  blocks confirmation with an actionable explanation.
- Confirmation re-validates all required conditions before writing anything.
- A successful sale stores unit-price snapshots, deducts stock, writes sale
  movements, links the Checkout as resolved by D-14, and clears the cart.
- A cancelled or failed checkout creates no Sale and makes no inventory
  change.
- Repeated confirmation cannot create duplicate sales.

## Stage 6: History and sale details

### Components

- **History segments:** Sales and Cancelled checkouts, subject to D-09.
- **Sales list:** newest first, grouped by Asia/Manila business date; show
  transaction summary, amount, and Completed/Reversed status.
- **Cancelled checkout list/detail:** read-only checkout summary, never shown
  as a Sale.
- **Sale detail:** immutable line items and totals, original timestamp/status,
  and reversal details when applicable.

### Rules and acceptance checks

- Completed sale details preserve quantity, price, total, cash, change, and
  timestamp.
- Completed and reversed sales have no edit or delete affordances.
- Cancelled checkouts do not appear in Sales.
- No history search, filtering, or advanced sorting is introduced.
- Date grouping and display use Asia/Manila.

## Stage 7: Reverse sale

### Components

- **Reverse-sale sheet:** concrete stock effect, full-sale assumption, required
  reason, and destructive confirmation.
- **Reversal detail block:** separate from the original sale details.
- **Reversal history row:** a distinguishable row if D-10 is approved.
- **Inactive-product note:** clarify that restored stock remains unsellable if
  the product is inactive, if D-15 is approved.

### Rules and acceptance checks

- Only a COMPLETED sale can be reversed, and only once.
- Reversal requires a reason and is guarded in the domain operation, not only
  in the UI.
- Reversal changes the Sale status, creates a linked Reversal record, restores
  stock, and writes restoration movements.
- Original sale details remain unchanged apart from status.
- Rapid repeated submissions cannot create multiple reversals.

## Stage 8: Dashboard

### Components

- **Metric cards:** today's completed sales total, completed sale count, active
  product count, and low-stock active product count.
- **Shortcut behavior:** metrics navigate to their corresponding areas.
- **Empty/zero states:** show zero values and a New sale action when there are
  no sales today; show the all-stocked state when no active products are low.
- **Date label:** display the Asia/Manila business date.

### Acceptance checks

- Metrics are derived from the in-memory records, not separately hardcoded.
- Reversed and cancelled transactions are excluded from completed-sale
  metrics.
- Dashboard does not show profit or other metrics outside the flow scope.

## Stage 9: Cross-flow QA and responsive validation

Validate the end-to-end sequence:

1. Add a product with initial stock.
2. Adjust stock and inspect its movement.
3. Complete a multi-line sale and inspect updated stock/history.
4. Cancel an incomplete checkout and verify no sale or stock change.
5. Reverse a completed sale and verify the restored stock and reversal record.
6. Confirm Dashboard metrics reconcile with transaction history.

Also verify:

- The UX flow's acceptance checks, including tab-switch cart retention and
  refresh reset.
- 320px layout without horizontal scrolling.
- Keyboard-open behavior, focus handling, keyboard navigation, and reduced
  motion.
- Status readability without color.
- Relevant lint, build, and focused automated tests.

## Dependency order

```text
Scope and decisions
        ↓
Domain foundation and in-memory state
        ↓
App shell and shared UI
        ↓
Products
        ↓
Inventory
        ↓
Checkout
        ↓
History and sale details
        ↓
Reversal
        ↓
Dashboard
        ↓
Cross-flow QA
```

The Dashboard is last because it depends on reliable product, stock, and sale
records. The domain foundation precedes screens so business rules do not end up
duplicated in React components.

## Out of scope unless explicitly approved

- Backend, database, localStorage, or other persistence.
- Authentication and account management.
- Customer management, utang/credit, expenses, and reports.
- Discounts, partial payments, barcode flows, supplier workflows, and other
features excluded by the UX flow.

## Source documents

- [UX flows](./sarisari-ux-flows.md)
- [Decisions register](./sarisari-decisions-register.md)
- [Flow-agent evaluation cases](./sarisari-agent-evals.md)
