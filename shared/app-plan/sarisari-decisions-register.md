# SariSari Manager: Decisions Register

This file is the only place decision status changes. The agent prompt never needs editing when a decision is answered.

Status values:
- **OPEN**: not approved. Agent uses the default and labels it `ASSUMED (D-xx)`.
- **APPROVED**: Product Owner confirmed. Agent treats as fact (never overrides the PRD).
- **REJECTED**: forbidden. Agent must not design it.

How to update: change Status, fill "PO answer" and "Date", and if the answer alters a PRD rule, update the PRD too. Do not leave the PRD and this register disagreeing.

## Decisions

| ID | Decision | Default | Status | PO answer | Date |
|---|---|---|---|---|---|
| D-01 | Checkout is a multi-line cart (PRD 6.3 describes one product, data model implies many) | Yes, multi-line | OPEN | | |
| D-02 | Checkout record is created when the first item is added, not when the Sell screen opens | First item added | OPEN | | |
| D-03 | Cart persists across tab switches; only explicit Cancel sets CANCELLED | Yes | OPEN | | |
| D-04 | Adding the same product twice merges into one line; stock validated on the combined quantity | Yes | OPEN | | |
| D-05 | Confirm re-validates stock, active status, price, and cash before any write | Yes | OPEN | | |
| D-06 | Price edited while product is in an open cart | Re-validate at Confirm, require re-confirm (alternative: snapshot on add) | OPEN | | |
| D-07 | Low-stock threshold defaults to 0 in the form so it never blocks saving | Yes | OPEN | | |
| D-08 | Duplicate product names | Warn, do not block | OPEN | | |
| D-09 | History uses two segments: Sales and Cancelled checkouts (interpretation of "displayed separately") | Yes | OPEN | | |
| D-10 | A Reversal also appears as its own distinguishable History row, in addition to the REVERSED badge on the original | Yes | OPEN | | |
| D-11 | Bottom nav below 768px, left rail at 768px and above | Yes | OPEN | | |
| D-12 | Nav label "Sell" for Sales / Checkout | Yes | OPEN | | |
| D-13 | UX-only additions: quick cash chips, "Set to max available", reason chips | Approve | OPEN | | |
| D-14 | State of a Checkout after it becomes a Sale. PRD defines only IN_PROGRESS and CANCELLED | No new status. Sale stores source `checkoutId`; Checkout is closed by that link | OPEN | | |
| D-15 | Reversal of a sale whose product is now Inactive | Allowed; stock restores; product stays Inactive and unsellable; show inline note | OPEN | | |
| D-16 | Initial stock creates an "Initial stock" movement when > 0 | Yes | OPEN | | |

## Known PRD gaps (for the Product Owner, not the agent to resolve)

| ID | Gap | Why it matters |
|---|---|---|
| G-01 | FR-PROD-07 does not list low-stock threshold as required, but the data table gives it a rule | Form validation ambiguity (see D-07) |
| G-02 | "Leave or cancel" an unfinished checkout (6.5): "leave" is undefined | Drives D-02 and D-03; wrong choice spams History |
| G-03 | Reversal "displayed separately" vs "newest first" ordering | Drives D-09 and D-10 |
| G-04 | No tablet/desktop navigation specified | Drives D-11 |
| G-05 | Sale line items for one product appearing twice are not addressed | Drives D-04 |
| G-06 | Inventory change type list includes "approved initial stock event" without defining approval | Drives D-16 |

## Change log

| Date | Change | By |
|---|---|---|
| | Register created, all decisions OPEN | |
