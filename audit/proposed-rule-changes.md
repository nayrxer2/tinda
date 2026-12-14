# Proposed Rule Changes

No business-rule meaning is changed in the draft. The following items are ambiguous or conflicting and require decisions through the decisions register:

| Area | Current evidence | Proposed meaning | Impact |
|---|---|---|---|
| Checkout creation | D-02 OPEN, default first item | Keep default assumption until PO decision | Existing implementation creates checkout on first cart add |
| Open-cart price change | D-06 OPEN; implementation has `cart.refresh-prices` and price-changed confirmation guard | No change made; PO must choose snapshot or revalidate/reconfirm | Refresh behavior may change cart line price |
| Checkout status after sale | D-14 OPEN, default no COMPLETED status; implementation closes via `saleId` while keeping IN_PROGRESS | No change made | History/UI must interpret closure via `saleId` |
| Reversal history row | D-10 OPEN | No change made | Current demo/UI evidence is inconsistent; verify before building a dedicated row |
| Initial stock movement | D-16 OPEN, implementation implements it | No meaning change; default only | Implemented behavior may be assumption, not approved |
| Asia/Manila midnight | UX requires Asia/Manila; implementation has timezone conversion | No meaning change | Add an explicit boundary test before claiming this edge is verified |
