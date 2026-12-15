# SariSari Manager: Proposed Domain Rules

This document is the proposed single canonical copy of SariSari business rules. It does not approve OPEN decisions. The decisions register remains the only place a decision status changes.

| Rule | Domain/UX meaning | Implementing file | Test |
|---|---|---|---|
| Demo data | The prototype is mobile-first and uses in-memory seed data; refresh resets it and disclosure is required | `app/(manager)/layout.tsx`, `app/components/app-shell.tsx`, `features/store-manager/data/demo-data.ts`, `features/store-manager/data/in-memory-repository.ts` | NO TEST |
| Money | Use integer centavos for authoritative values; `12.5` is 1250 centavos and display is `₱12.50`; never use floats | `features/store-manager/domain/money.ts` | `features/store-manager/domain/operations.test.mts`: `parses peso text...` |
| Product validation | Required name/unit; price is an integer centavo value greater than zero; stock and low-stock threshold are whole numbers; threshold may be 0 | `features/store-manager/domain/operations.ts` | NO TEST |
| Duplicate names | Duplicate names warn but do not block | `features/store-manager/domain/operations.ts` | NO TEST |
| New product status | New products start ACTIVE | `features/store-manager/domain/operations.ts` | NO TEST |
| Product stock editing | Stock is not editable in Product Management; use Inventory | `features/store-manager/domain/operations.ts` | NO TEST |
| Initial stock movement | Initial stock greater than zero creates an INITIAL_STOCK movement; this behavior follows D-16's OPEN default, not approval | `features/store-manager/domain/operations.ts` | NO TEST |
| Historical price | A sale stores unit-price snapshots; later product-price edits do not alter historical line prices | `features/store-manager/domain/operations.ts`, `features/store-manager/domain/types.ts` | NO TEST |
| Inventory quantity | Add/remove quantities are positive safe integers | `features/store-manager/domain/operations.ts` | `operations.test.mts`: `inventory removal...` |
| Inventory reason | Adjustment removal requires a non-whitespace reason; successful adjustment writes a movement with resulting stock | `features/store-manager/domain/operations.ts` | `operations.test.mts`: `inventory removal...` |
| Negative stock | Sale, adjustment, and reversal paths must not make stock negative | `features/store-manager/domain/operations.ts` | `operations.test.mts`: inventory and sale/reversal tests |
| Inactive stock | Inactive products remain visible and stock-adjustable, do not appear in the active picker, and receive no low-stock badge | `features/store-manager/domain/operations.ts`, `features/store-manager/components/inventory-screen.tsx` | NO TEST |
| Low stock | Low-stock applies to ACTIVE products only and is stock >0 at or below threshold | `features/store-manager/domain/dashboard.ts` | `operations.test.mts`: dashboard test |
| Cart merge | Adding the same product merges duplicate cart lines and validates the combined quantity | `features/store-manager/domain/operations.ts` | `operations.test.mts`: merge test |
| Checkout creation | A checkout is created when the first item is added, not when Sell is opened; this follows D-02's OPEN default | `features/store-manager/domain/operations.ts` | NO TEST |
| Tab navigation | Switching tabs preserves the cart; refresh clears memory; explicit cancellation alone changes an in-progress checkout | `features/store-manager/state/provider.tsx`, `features/store-manager/domain/operations.ts` | NO TEST |
| Sale confirmation | Confirmation revalidates every line quantity, active status, available stock, line price, and cash before a write | `features/store-manager/domain/operations.ts` | `operations.test.mts`: atomic sale test |
| Cash | Cash must be a non-negative safe integer and at least the total; shortfall is reported and change cannot be negative | `features/store-manager/domain/operations.ts` | `operations.test.mts`: parse, atomic sale tests |
| Sale atomicity | A failed confirmation writes no sale, stock change, checkout change, or movement | `features/store-manager/domain/operations.ts` | `operations.test.mts`: atomic sale test |
| Duplicate submission | A successful sale clears the current checkout and repeated confirmation creates no second sale | `features/store-manager/domain/operations.ts` | `operations.test.mts`: atomic sale test |
| Cancel checkout | With items, explicit Cancel sets status CANCELLED and timestamp; empty cart creates no checkout record; cancel creates no sale or inventory change | `features/store-manager/domain/operations.ts` | NO TEST |
| Successful sale | Store line snapshots and totals/cash/change, deduct stock, create SALE movements, and link the sale to its checkout | `features/store-manager/domain/operations.ts`, `features/store-manager/domain/types.ts` | `operations.test.mts`: atomic sale test |
| Completed sale immutability | Completed and reversed sales have no edit/delete behavior; reversal changes status only on the original sale | `features/store-manager/domain/operations.ts` | `operations.test.mts`: reversal test |
| Reversal eligibility | Only COMPLETED sales can be reversed, and only once | `features/store-manager/domain/operations.ts` | `operations.test.mts`: reversal test |
| Reversal reason | Reversal requires a non-whitespace reason and reason is domain-guarded | `features/store-manager/domain/operations.ts` | NO TEST |
| Reversal effect | Reversal creates a linked record, restores stock, and creates REVERSAL movements; original details remain unchanged except status | `features/store-manager/domain/operations.ts` | `operations.test.mts`: reversal test |
| Inactive reversal | Reversing a sale for an inactive product restores stock while the product remains inactive and unsellable; D-15 remains OPEN | `features/store-manager/domain/operations.ts` | NO TEST |
| History | Cancelled checkouts are excluded from Sales; completed-sale details are read-only; no history search/filter/sort is in scope | `features/store-manager/components/history-screen.tsx`, `features/store-manager/components/sale-detail-screen.tsx` | NO TEST |
| Dashboard | Completed sales only; exclude reversed/cancelled sales; derive metrics from records; date grouping and labels use Asia/Manila | `features/store-manager/domain/dashboard.ts`, `features/store-manager/domain/business-time.ts` | `operations.test.mts`: dashboard test |
| Accessibility/design | Status is icon plus text, destructive actions confirm consequences, touch targets and safe areas support keyboard/mobile use, and 320px layouts do not horizontally scroll | `app/`, `features/store-manager/components/` | NO TEST |
