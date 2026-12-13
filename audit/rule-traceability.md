# Rule-to-Test Traceability

| Rule | Implementing file | Covering test | Status |
|---|---|---|---|
| Peso input has exact centavo representation | `features/store-manager/domain/money.ts` | `operations.test.mts`: parse/format test | Verified |
| Product name, positive price, stock, threshold, and unit are validated | `features/store-manager/domain/operations.ts` | NONE | Not verified |
| Duplicate product names warn, do not block | `operations.ts: duplicateProductWarning` | NONE | Not verified |
| New products start ACTIVE | `operations.ts: applyProductCreate` | NONE | Not verified |
| Stock is not editable through product update | `operations.ts: applyProductUpdate` | NONE | Not verified |
| Price edit does not change old sale lines | Sale lines are snapshots in `types.ts` and sale completion in `operations.ts` | NONE | Not verified |
| Initial stock >0 creates INITIAL_STOCK movement | `operations.ts: applyProductCreate` | NONE | Not verified |
| Inventory add/remove quantities are positive whole numbers | `operations.ts: applyInventoryAdjustment` | `operations.test.mts`: inventory removal test | Verified |
| Inventory removal reason is required | `operations.ts: applyInventoryAdjustment` | `operations.test.mts`: inventory removal test | Verified |
| Removal cannot make stock negative | `operations.ts: applyInventoryAdjustment` | `operations.test.mts`: inventory removal test | Verified |
| Successful adjustment creates movement with resulting stock | `operations.ts: applyInventoryAdjustment` | NONE | Not verified |
| Checkout merges duplicate product lines and validates combined quantity | `operations.ts: applyCartAdd` | `operations.test.mts`: merge test | Verified |
| Confirmation revalidates product, stock, price, and cash | `operations.ts: validateSaleConfirmation` | `operations.test.mts`: atomic sale test | Verified |
| Failed confirmation writes nothing | `operations.ts: applySaleComplete` | `operations.test.mts`: atomic sale test | Verified |
| Repeated confirmation cannot create duplicate sale | `operations.ts: applySaleComplete` via emptying current checkout | `operations.test.mts`: atomic sale test | Verified |
| Cancelled or failed checkout creates no sale or stock change | `operations.ts: applyCheckoutCancel`, `applySaleComplete` | NONE | Not verified |
| Successful sale snapshots prices and deducts stock atomically | `operations.ts: applySaleComplete` | `operations.test.mts`: atomic sale test | Verified |
| Cancelled checkout never appears as sale | Domain sale creation and checkout status in `operations.ts` | NONE | Not verified |
| Completed/reversed sales are immutable except status | `operations.ts: applySaleReverse` | `operations.test.mts`: reversal test | Verified |
| Only COMPLETED sale can reverse, only once | `operations.ts: applySaleReverse` | `operations.test.mts`: reversal test | Verified |
| Reversal requires reason | `operations.ts: applySaleReverse` | NONE | Not verified |
| Reversal restores stock and creates linked movement/reversal | `operations.ts: applySaleReverse` | `operations.test.mts`: reversal test | Verified |
| Reversal of inactive product remains inactive | `operations.ts: applySaleReverse` | NONE | Not verified |
| Dashboard uses Asia/Manila and completed sales only | `domain/business-time.ts`, `domain/dashboard.ts` | `operations.test.mts`: dashboard test | Verified |
| Reversed/cancelled data excluded from today's dashboard | `domain/dashboard.ts` | `operations.test.mts`: dashboard test | Verified |
| Refresh clears in-memory demo data | `ManagerLayout`, `createDemoData`, `InMemoryStoreRepository` | NONE | Not verified |
| 320px layout, safe areas, touch targets, reduced motion | UI components/styles | NONE | Not verified |
| Status is text plus icon, not color alone | `status-badge.tsx` and UI badges | NONE | Not verified |

UI-component implementation findings:
- Business transitions are generally delegated to `features/store-manager/domain/operations.ts`, not React event handlers.
- UI components add presentation validation or refresh calls, but core stock/sale/reversal checks are domain operations.
- `applyCartRefreshPrices` refreshes open-cart prices, so price handling may contradict the snapshot-at-add assumption rather than a final approved rule. This is a proposed rule-change candidate and must not be silently resolved.
