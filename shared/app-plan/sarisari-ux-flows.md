# SariSari Manager: UX Flow Design

Scope: mobile-first frontend prototype. In-memory data only. Source: PRD ENG-SSM-20261126-01.
Primary user: a store owner, one thumb, one hand, customer waiting at the counter.

---

## 0. Ruthless review: where the PRD will hurt your flows

The PRD is strong on rules and weak on interaction. These gaps will become bugs or agent-invented behavior if you do not decide them now. Each has a recommendation; override with a reason, not a feeling.

| # | Problem | Why it hurts | Recommendation |
|---|---|---|---|
| 1 | 6.3 describes a single-product sale; the data model (Sale line items, Checkout "items") is multi-line | A store customer buys 3 different things. Single-line checkout makes the product useless | Checkout is a **cart with multiple lines**. Rewrite 6.3 accordingly |
| 2 | "Create a Checkout record when checkout begins" | Opening the screen and leaving would spam CANCELLED records into history | Create the record on **first line item added**, never on screen open. An empty cart leaves no trace |
| 3 | "Leave or cancel the unfinished checkout" (6.5) | "Leave" is undefined. Switching tabs is not abandonment | Cart **persists across tab switches** within the session. Only the explicit **Cancel checkout** button sets CANCELLED. A refresh wipes memory anyway (disclosed) |
| 4 | Same product added twice | Stock check on separate lines can be bypassed (5+5 against stock 8) | **Merge into one line**, validate the combined quantity |
| 5 | State can change between IN_PROGRESS and confirm (product deactivated, stock adjusted) | Confirm could sell inactive or unavailable goods | **Re-validate everything at Confirm**, not only on input |
| 6 | Sales History: "newest first" plus "cancelled displayed separately" plus "no filtering" | These conflict. Separate display is effectively a view switch | Use a two-segment control: **Sales** and **Cancelled checkouts**. Flag it to the Product Owner as an accepted exception to "no filtering" |
| 7 | Reversal "shown separately from original" | Unclear if one row or two | Original Sale row carries a REVERSED badge. Reversal details appear as a **linked block inside the sale detail**, plus a timeline entry at reversal time (see F9) |
| 8 | Desktop/tablet navigation unspecified | Bottom nav on a 1280px screen looks broken | Bottom nav below 768px, **left rail from 768px up**. Same 5 destinations |
| 9 | Reason field is free text only | Slow on mobile, produces garbage ("x") | Reason chips plus free text. Whitespace-only is invalid |
| 10 | Initial stock is "approved initial stock event" in inventory change types | If product creation does not write a movement, history starts blind | Creating a product writes an **Initial stock** movement (skip when initial stock is 0) |
| 11 | Reversal restores stock to a product that may now be Inactive | Edge case nobody designed | Allowed. Stock restores, product stays Inactive, show an inline note |
| 12 | Temporary-data disclosure has no placement | Will be a modal nobody reads or nothing at all | Persistent slim banner on Dashboard plus one-time first-run notice. Never a blocking modal on every load |

Assumption I am challenging: that "frontend prototype" means flows can be loose. It does not. This prototype exists to prove the workflow, so the flow IS the deliverable.

---

## 1. Design principles (for decisions you will hit later)

1. **Checkout is the hero.** It is the highest-frequency, highest-pressure task. Everything else serves it.
2. **Block, then explain, then offer a fix.** Never silent disable. Every blocked action says why and how to resolve.
3. **Status is never color only.** Icon plus text label on every badge.
4. **Destructive means confirm, and confirm repeats the consequence.** Reversal and cancel-with-items only.
5. **Immutable means visibly read-only.** Completed sales show no edit affordances at all, not disabled ones.
6. **Money is typed text, parsed to integer centavos.** Never floats, never `type=number` with spinners.
7. **One primary action per screen**, bottom-anchored, thumb reachable.

---

## 2. Information architecture

```
App shell
├── Bottom nav (mobile) / Left rail (>=768px)
│   ├── Dashboard
│   ├── Products
│   ├── Inventory
│   ├── Sell  (Sales / Checkout)   <- visually emphasized center item
│   └── History (Sales History)
│
├── Dashboard
│   └── shortcut cards -> Products | Inventory (low stock) | Sell | History
├── Products
│   ├── Product list
│   ├── Product form (add / edit)  [full screen on mobile]
│   └── Product detail (status toggle)
├── Inventory
│   ├── Stock list (with low-stock indicator)
│   ├── Adjust stock (bottom sheet)
│   └── Movement history (per product)
├── Sell
│   ├── Cart (product picker + lines)
│   ├── Payment (cash received, change)
│   └── Sale confirmation
└── History
    ├── Segment: Sales | Cancelled checkouts
    ├── Sale detail (read-only)
    └── Reverse sale (bottom sheet, confirm)
```

Nav label note: PRD says "Sales / Checkout". Use **Sell** as the nav label (short, verb, fits 5 tabs at 360px) and "Checkout" as the screen title.

---

## 3. Flows

Legend: `[ ]` screen, `( )` system action, `<>` decision, `!!` blocked state.

### F0. First run and data disclosure

```
[App load] -> (seed sample data) -> [Dashboard]
                                       |
                    [Info banner: "Demo data. Resets on refresh. Nothing is saved."]
                                       |
                     <first visit?> -yes-> [Dismissible notice w/ same text]
```

- Banner stays on Dashboard even after the notice is dismissed (PRD requires clear disclosure).
- Also surface a small "Demo data" chip in the app header on all screens.

### F1. Dashboard review

```
[Dashboard]
  Cards: Today's sales (₱) | Sales count | Active products | Low stock
  Tap "Low stock" -> [Inventory, pre-scoped to low-stock items]
  Tap "Today's sales" or count -> [History > Sales]
  Tap "Active products" -> [Products]
  Primary CTA: "New sale" -> [Sell]
```

States:
- Zero sales today: show ₱0.00 and 0, plus the line "No sales yet today" with the New sale CTA. Do not hide the cards.
- Low stock 0: show 0 with a check icon and "All stocked".
- "Today" label shows the Asia/Manila date explicitly (e.g., "Mon, Dec 7"), so the rule is visible and testable.
- Metrics count COMPLETED only. A reversed sale disappears from today's totals immediately. Add a subtle footnote: "Reversed and cancelled not included."

Challenge: FR-DASH-01 says Dashboard displays navigation to all four areas, but bottom nav already does that. Dashboard cards are **contextual shortcuts**, not duplicate navigation. Do not build a second menu.

### F2. Add a product

```
[Products] -> tap "Add product" (FAB or header button)
  -> [Product form]
     Fields: Name* | Price (₱)* | Selling unit* | Initial stock* | Low-stock threshold* | Category | Image
  -> tap Save
  -> (validate all fields) <valid?>
       no  -> !! inline errors, focus first invalid field, scroll to it
       yes -> (create Product ACTIVE) -> (write Initial stock movement if > 0)
           -> [Products list] + toast "Added {name}" (product highlighted briefly)
```

Rules to encode in the form:
- Low-stock threshold is required in the PRD data table as a whole number min 0, but not listed required in FR-PROD-07. **Default it to 0 prefilled** so it never blocks, and confirm with the Product Owner.
- Unit label: free text with suggestion chips (pc, pack, sachet, bottle, can, kg is excluded because decimals are unsupported; avoid suggesting weight units that imply decimals).
- Price input: peso text field, accepts `12`, `12.5`, `12.50`; rejects `0`, negatives, 3+ decimals. Display reformatted to 2 decimals on blur.
- Stock and threshold: numeric keypad (`inputmode="numeric"`), digits only.
- Image: optional, placeholder tile shown when omitted. No external service.
- Cancel/back with unsaved input: confirm discard only if the form is dirty.
- Duplicate name: warn, do not block (the PRD does not forbid it). Flag as an open decision.

### F3. Edit or deactivate a product

```
[Products] -> tap product -> [Product detail]
   -> "Edit" -> [Product form, prefilled]
        Editable: name, price, unit, category, image, threshold, status
        Read-only: Product ID, current stock ("Manage in Inventory" link)
   -> Save -> (validate) -> (update; history untouched) -> back + toast
   -> Status toggle Active/Inactive
        Deactivate -> [Confirm sheet]
          "{name} will no longer be available for sale. Stock and history are kept."
          [Deactivate] [Keep active]
        Reactivate -> immediate, toast with Undo
```

Rules:
- Changing price shows helper text: "Past sales keep their original price." This directly serves FR-PROD-10 trust.
- Stock appears as plain text with an arrow link to Inventory, not a disabled input (a disabled input invites "why can't I edit this?").
- If this product is in an IN_PROGRESS cart when deactivated: cart line becomes invalid (see F4 edge cases).

### F4. Checkout (core flow)

```
[Sell: empty cart]
  -> tap "Add item" / search -> [Product picker: Active only]
        search by name, shows price + stock left
        out-of-stock items shown, tagged "Out of stock", not selectable
  -> select product -> (add line qty 1)  <first line?> yes -> (create Checkout IN_PROGRESS)
  -> [Cart with lines]
        per line: name, unit price, qty stepper (+/-/type), line total, remove
        footer: Total (sticky), "Continue to payment"
  -> <any line invalid?> yes -> !! block, see F5
  -> tap Continue -> [Payment]
        Total (large) | Cash received (input) | Quick amounts | Change (live)
  -> <cash >= total?> no -> !! "Cash is ₱{short} short", Confirm disabled with reason visible
  -> tap "Confirm sale"
  -> (re-validate stock, active status, price, cash) <ok?> no -> back to Cart with line errors
  -> (create Sale COMPLETED, snapshot unit prices, deduct stock, write Sale movements,
      link the Checkout to the new Sale without inventing a new Checkout status (decision D-14), clear cart)
  -> [Sale confirmation]
        Check icon + "Sale complete"
        CHANGE (largest element on screen)
        Items summary, total, cash
        Actions: "New sale" (primary) | "View sale"
```

Interaction details:
- **Qty stepper**: minus at qty 1 does not remove the line (that causes accidental deletion). Use an explicit remove control plus an Undo toast.
- **Qty typed input**: digits only. Empty or 0 shows an inline error and the line total shows an em dash until fixed.
- **Live stock hint** under each line: "12 available". Turns to an error state at overage.
- **Cash input**: peso text, formats on blur. Quick-amount chips: **Exact**, then bill denominations (₱20, ₱50, ₱100, ₱500, ₱1000) filtered to amounts at or above the total. This is an addition beyond the PRD. It is UX only and adds no data, but it needs Product Owner approval because the PRD is strict about scope.
- **Change display**: ₱0.00 when exact. Never negative. When cash is short show "Short by ₱X" in place of change, with icon and text.
- **Back from Payment** returns to Cart with everything intact.
- **Double-tap protection**: Confirm disables immediately after first activation to prevent double sale.
- **Tab switching** mid-cart: cart persists. A small badge on the Sell tab shows the number of cart lines.

Edge cases:
| Case | Behavior |
|---|---|
| Product deactivated while in cart | Line flagged "No longer available", total excludes it, Confirm blocked until removed |
| Stock reduced by manual adjustment mid-cart | Re-validate on Confirm; line errors shown on return to cart |
| Same product added twice | Merge, qty increments, brief highlight on the line |
| Price edited mid-cart | Cart line updates to current price at Confirm re-validation; show a notice "Price updated" and require re-confirm. Alternative is to snapshot on add; pick one and document it (open decision #3) |
| Total is huge | No artificial max (PRD). Format with thousands separators. Ensure long values do not overflow the sticky footer |

### F5. Insufficient stock

```
[Cart] user raises qty beyond available
  -> (validate on change, not only on submit)
  -> !! inline on that line: "Only 3 available. You requested 5."
  -> line outline + icon + text (not color only)
  -> actions on the line: [Set to 3] [Remove]
  -> footer: "Continue" disabled, reason shown above button: "Fix 1 item to continue"
  -> no Sale created, no stock change (nothing is written until Confirm)
```

PRD 6.4 requires showing requested and available quantities. The **Set to max** quick fix is an ergonomic addition. Keep it.

Zero available: the picker already prevents selection, but if reached via a race, show "Out of stock" with Remove only.

### F6. Cancel an incomplete checkout

```
[Cart or Payment] -> tap "Cancel checkout"
  <cart has lines?>
    no  -> nothing to cancel, just clear UI (no record exists, see rule #2)
    yes -> [Confirm sheet]
        "Cancel this checkout? {n} items will be discarded. Stock is not affected."
        [Cancel checkout] (destructive style)  [Keep editing]
      -> (set Checkout CANCELLED + cancellation timestamp)
      -> (no Sale, no Reversal, no inventory change)
      -> [Sell: empty cart] + toast "Checkout cancelled"
```

- The cancel control must be visually secondary to Confirm, and spatially away from it.
- Cancelled checkouts appear only under History > Cancelled checkouts.

### F7. Adjust inventory

```
[Inventory] -> tap product row (or "Adjust" button)
  -> [Adjust stock bottom sheet]
     Product name + current stock (context)
     Toggle: Add stock | Remove stock
     Quantity (positive whole number)
     Reason: chips + free text
     Live preview: "Stock after: 17"
  -> tap Save
  -> (validate) <valid?>
       qty empty/0/non-integer -> !! "Enter a whole number greater than 0"
       remove > current        -> !! "Can't remove 8. Only 5 in stock."
       reason empty/whitespace -> !! "Add a reason"
       yes -> (update stock, write movement with resulting stock)
           -> close sheet, list row updates, toast "Stock updated: 5 -> 13"
```

Reason chips: Add: Received stock, Count correction, Returned. Remove: Damaged, Expired, Lost, Count correction, Own use. Selecting "Other" focuses the text field. Chip selection populates the reason; the stored value is still a non-empty string.

Stock list design:
- Row: name, current stock + unit, status badge.
- Badges: **Out of stock** (0), **Low stock** (at or below threshold and above 0), **In stock**. Icon plus text on all. Inactive products show an **Inactive** tag but still list stock (FR-PROD-18).
- Low-stock rule applies to Active products only (FR-DASH-05). For Inactive products do not show the Low-stock badge; show Inactive only.
- Entry from Dashboard "Low stock" opens the list pre-scoped. This pre-scoping is a navigation state, not a filter feature. Show a clear "Showing low stock. Show all" link.

Movement history (per product, newest first):
```
Type            Change   Stock after   Reason/source        Time
Sale             -2         10         Sale #S-0042         10:42
Manual increase  +20        12         Received stock       09:15
Reversal         +2         14         Reversal of #S-0040  Yesterday
```
- Change type uses text label plus sign plus icon. Sale and reversal rows link to the sale.

### F8. Sales History review

```
[History]
  Segment: Sales | Cancelled checkouts
  Sales tab: newest first, grouped by Asia/Manila business date (sticky date headers)
    Row: Sale ID, time, item summary ("Coke x2, Chippy x1"), total, status badge
    Status badges: Completed | Reversed (icon + text)
  Cancelled tab: Checkout ID, time cancelled, item count
    Rows are not tappable into a Sale view; detail is a read-only summary
  Tap a Sale -> [Sale detail]
```

Sale detail (read-only):
- Header: Sale ID, original timestamp, status badge.
- Line items: product, qty, unit price used, line total.
- Totals: Total, Cash received, Change.
- If COMPLETED: single destructive-styled secondary action **Reverse sale**. No edit, no delete anywhere.
- If REVERSED: no reverse action. Show a linked **Reversal** block (F9).
- Empty state: "No sales yet" with a New sale button. Cancelled empty: "No cancelled checkouts."

Scale caution: "no filtering" is acceptable for a demo, but a long newest-first list needs date grouping and lazy rendering or it becomes unusable. Date headers are the minimum viable navigation aid and are not filtering.

### F9. Reverse a completed sale

```
[Sale detail, COMPLETED] -> tap "Reverse sale"
  -> [Reverse sheet]
      Heading: "Reverse sale {ID}?"
      Summary of what happens:
        - Stock returns: Coke +2, Chippy +1
        - Sale stays on record, marked Reversed
        - This can only be done once and cannot be undone
      Assumption note: "Assumes all items are returned and resellable."
      Reason (required): chips + free text
      Buttons: [Reverse sale] (destructive)  [Cancel]
  -> (validate reason) -> (re-check sale is still COMPLETED)
  -> (Sale status COMPLETED -> REVERSED, nothing else on Sale changes)
  -> (create Reversal record: reason, timestamp, restored quantities, movements)
  -> (restore stock, write reversal-restoration movements)
  -> [Sale detail, REVERSED]
      Badge: Reversed
      Original block unchanged
      Reversal block (visually separate card): reason, reversed at, restored quantities
      Toast: "Sale reversed. Stock restored."
```

Rules:
- The confirm sheet must state the stock effect in concrete numbers. This is the contract with the user and the PRD's "traceable" intent.
- After reversal, no second reversal control exists in the UI. Also guard in the domain service (UI is not the safety net).
- If a restored product is Inactive, show inline note: "{name} is inactive. Stock restored but it still can't be sold."
- Timeline: Reversal also appears as its own row in History (Reversal, linked to original, at reversal time) so "original and reversal distinguishable" is satisfied on the list, not only in detail. Decide row design: Reversal rows use a distinct icon, show "Reversal of #S-0040", and the amount shown as returned, not as sales.

### F10. Navigation behavior

- Bottom nav: persistent on all top-level screens. Hide it on full-screen forms (Product form) and in the Payment step so the primary CTA is not crowded. Provide back arrow there.
- Active tab: filled icon, label bold, `aria-current="page"`. Never icon alone.
- Sell tab shows a count badge when cart has lines (with accessible text "n items in cart").
- Back behavior: Payment -> Cart -> (previous tab). Confirmation -> New sale resets to empty cart. Browser back from Confirmation must not re-submit or re-open Payment with a completed cart.

---

## 4. State matrix

| Screen | Empty | Populated | Error / blocked | Notes |
|---|---|---|---|---|
| Dashboard | Zeros plus CTA | Metrics | n/a (in-memory) | Demo banner always |
| Products | "No products yet" + Add | List | Form validation | Inactive visibly tagged |
| Inventory | "Add a product first" | List + badges | Adjust validation | Inactive stock visible |
| Cart | "Cart is empty" + Add item | Lines + total | Stock/inactive per line | Sticky footer |
| Payment | n/a | Total, cash, change | Short cash | Confirm disabled with reason |
| History | "No sales yet" | Date-grouped list | n/a | Two segments |
| Sale detail | n/a | Read-only | n/a | Reverse only if COMPLETED |

No loading skeletons are required (synchronous in-memory data). Do not fake latency. If you later swap in a repository with async calls, add loading states then and not before.

---

## 5. Validation and microcopy

Rules: say what is wrong, where, and how to fix it. Plain English, structured for later localization (keys, not inline strings).

| Context | Message |
|---|---|
| Name empty | Enter a product name |
| Price invalid | Enter a price greater than ₱0.00 |
| Price decimals | Use at most 2 decimal places |
| Stock/threshold invalid | Enter a whole number, 0 or more |
| Unit empty | Enter a selling unit, for example "pc" |
| Qty invalid | Enter a whole number greater than 0 |
| Insufficient stock | Only {available} available. You requested {requested}. |
| Cash empty | Enter the cash received |
| Cash short | Cash is ₱{shortfall} short |
| Adjust remove too many | Can't remove {n}. Only {stock} in stock. |
| Reason empty | Add a reason |
| Reverse blocked (already reversed) | This sale was already reversed |
| Demo disclosure | Demo data. Resets when you refresh. Nothing is saved. |

Every error: associated to its field via `aria-describedby`, announced politely (`aria-live`), and the first invalid field receives focus on submit.

---

## 6. Accessibility and mobile ergonomics checklist (flow-level)

- Touch targets at least 44x44 px; steppers and chips included. Space destructive actions away from primary ones.
- Primary actions anchored to the bottom, above the safe area and nav. Keyboard-open state must not hide the CTA or the cash field (use visual viewport handling).
- Numeric keypad for quantity and stock; decimal keypad for money; no `type=number` spinners.
- Focus management: when a bottom sheet opens, trap focus and return it to the trigger on close. After a successful save, move focus to a sensible landing (heading or the updated row).
- Toasts for success only, with enough time and not as the sole error channel. Errors stay inline.
- Status = icon + text + color. Verify contrast of badges and disabled-with-reason states.
- Respect reduced motion for the highlight and sheet animations.
- No horizontal scroll at 320px. Long product names truncate with full name available in detail.

---

## 7. Decisions needed from the Product Owner

| # | Decision | My recommendation |
|---|---|---|
| 1 | Checkout is a multi-line cart | Yes |
| 2 | Quick cash amount chips and "Set to max" stock fix (additions beyond PRD) | Approve; zero data impact |
| 3 | Price edited while product is in an open cart | Re-validate at Confirm and require re-confirm, or snapshot on add; pick one |
| 4 | Low-stock threshold required or defaulted to 0 | Default 0, always valid |
| 5 | Duplicate product names | Warn, do not block |
| 6 | Reversal rows in History timeline in addition to the badge on the original | Yes, separate distinguishable row |
| 7 | Sales / Cancelled segmented view counts as an exception to "no filtering" | Yes, required by "displayed separately" |
| 8 | Left rail for tablet/desktop | Yes |
| 9 | Nav label "Sell" instead of "Sales / Checkout" | Yes |
| 10 | PRD defines Checkout statuses IN_PROGRESS and CANCELLED only. What is the state of a Checkout after it becomes a Sale? (register ID D-14) | Do not add a status. The Sale stores its source checkoutId and the Checkout record is closed by that link |

---

## 8. Flow-level acceptance checks (test these, not only the PRD)

- [ ] Opening Sell and leaving without adding an item creates no Checkout record.
- [ ] Switching tabs mid-cart keeps the cart; refresh clears it (and the demo notice explains why).
- [ ] Only Cancel checkout produces a CANCELLED record, only when the cart has lines.
- [ ] Adding the same product twice merges and validates the combined quantity.
- [ ] Confirm re-validates stock, active status and cash; a failed re-validation writes nothing.
- [ ] Confirm cannot be double-fired.
- [ ] Money entered as `12.5` stores 1250 centavos and displays ₱12.50; no float arithmetic anywhere.
- [ ] Change is never negative; short cash shows the shortfall.
- [ ] Stock after Sale, Reversal and Adjustment matches the movement history sum.
- [ ] A reversed sale leaves Dashboard totals and counts, and its original record is byte-for-byte unchanged except status.
- [ ] A second reversal is impossible in both UI and service.
- [ ] Inactive product: not selectable in picker, visible in Inventory, no Low-stock badge, stock still adjustable.
- [ ] Dashboard "today" boundary uses Asia/Manila even when the device timezone differs.
- [ ] 320px width: no horizontal scroll on any screen.
- [ ] Every status badge is understandable in grayscale.

---

## 9. Suggested build order for the flows

1. App shell, nav, seed data, demo disclosure (F0, F10)
2. Product add/edit/status (F2, F3)
3. Inventory list, adjust, movement history (F7)
4. Checkout cart, payment, confirmation (F4, F5, F6)
5. History list and sale detail (F8)
6. Reversal (F9)
7. Dashboard (F1), last, because it only reads from everything above

Reason for this order: Checkout and Reversal depend on stock, movements, and products being correct. Dashboard has no logic of its own; building it first just creates fake numbers you will have to unfake.

---

## 10. Next deliverables I can produce

- Low-fidelity wireframes per screen (Checkout and Reversal first)
- Component inventory and state list per component (for your frontend agent skills)
- Domain service contract for validation rules (so UI and logic stay separate, per the PRD)
