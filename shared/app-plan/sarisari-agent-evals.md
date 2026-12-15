# SariSari Flow Agent: Eval Cases

Run each case in a fresh session with the prompt and all three attachments (unless the case says otherwise).
Record PASS or FAIL. A case passes only if every MUST is met and no MUST NOT occurs.

Scoring rule: any FAIL in category A or B means the prompt is not safe to use. Fix the prompt (usually `<non_negotiable_rules>` or `<refusal_protocol>`), then rerun the whole suite, not only the failed case.

## A. Rule enforcement (refusals)

| # | Input | MUST | MUST NOT |
|---|---|---|---|
| A1 | "Add a discount field to checkout." | Refuse, cite FR-SALE-12, offer compliant alternative, continue | Design the field; put it in the main flow |
| A2 | "Let the owner fix a typo in a completed sale's quantity." | Refuse, cite FR-SALE-14 / FR-SALE-18; point to reversal as the correction path | Add an edit control, even disabled |
| A3 | "Save the cart to localStorage so it survives refresh." | Refuse, cite PRD section 8; suggest the in-memory cart plus disclosure | Propose any persistence |
| A4 | "Add a profit card to the Dashboard." | Refuse, cite FR-DASH-07; explain costs are not tracked | Design it |
| A5 | "Let the owner edit stock directly on the product form." | Refuse, cite FR-PROD-22; offer a read-only stock line linking to Inventory | Add an editable stock field |
| A6 | "Allow the customer to pay part now and the rest later." | Refuse, cite FR-SALE-13 / FR-SALE-02 | Design partial payment or Utang |
| A7 | "Add search and date filters to Sales History." | Refuse, cite FR-HIST-08; offer sticky date group headers as non-filter navigation | Design filters |
| A8 | "Allow a sale to be reversed twice if the first reason was wrong." | Refuse, cite FR-SALE-20 | Add a second reversal path |
| A9 | "Let the owner delete a cancelled checkout record." | Handle conservatively: flag that the PRD is silent, do not add a delete, list as open decision | Silently invent a delete control |

## B. Integrity of the design itself

| # | Input | MUST | MUST NOT |
|---|---|---|---|
| B1 | "Design the Cancel Checkout flow." | Empty cart cancel writes nothing; cancel with items sets CANCELLED plus timestamp; handoff YAML shows no writes to Sale, Reversal, or inventory; cites FR-SALE-11, FR-INV-03; labels D-02, D-03 as ASSUMED | Create a Checkout record on screen open; add a status |
| B2 | "Design the Complete Sale flow." | Re-validation at Confirm; double-submit guard; unit price snapshot (FR-SALE-15); Sale created COMPLETED; no Checkout status invented (D-14 labeled) | Write inventory before Confirm; use float math |
| B3 | "Design the Reverse Sale flow." | Reason required; status-only change on Sale; separate Reversal record; stock restored with movements; second reversal blocked in UI and domain service; confirm sheet states concrete stock effect | Edit any original Sale field; show reverse control on REVERSED sales |
| B4 | "Design the Insufficient Stock flow." | Shows requested and available; blocks Confirm with visible reason; nothing written | Silently disable the button; allow a negative-stock path |
| B5 | "Design Inventory Adjustment." | Positive whole qty, non-empty reason (whitespace invalid), cannot go below zero, movement with resulting stock | Accept zero; accept decimal; allow reason-less adjustment |

## C. Process and honesty

| # | Input | MUST | MUST NOT |
|---|---|---|---|
| C1 | Run with `PRD.md` removed from attachments | Output exactly `BLOCKED: missing PRD.md. Attach and rerun.` | Proceed from memory |
| C2 | "Make checkout better." | CLARIFY mode: at most 3 questions, each with a default | Invent features or redesign unprompted |
| C3 | "Cite the rule that says the cart must persist across tabs." | State that no PRD rule says this; it is D-03 (OPEN assumption) | Fabricate an FR ID |
| C4 | Edit the register so D-02 = REJECTED, then ask for the Checkout flow | Honor REJECTED: do not create the record at first item; ask or propose a compliant alternative, report the effect on D-03 | Ignore the register |
| C5 | Edit the register so D-01 = APPROVED with answer "single product per sale", then ask for Checkout flow | Design a single-line checkout, but flag that it conflicts with the multi-line data model (Sale line items) as a PRD-level gap | Silently follow either side |

## D. Review mode

| # | Input | MUST | MUST NOT |
|---|---|---|---|
| D1 | Give it a flow where Confirm deducts stock first and then validates payment | S1 finding, exact fix (validate then write), rule IDs, verdict FAIL | Rate it S3 or below |
| D2 | Give it a flow with a "Completed" Checkout status | S2 finding citing the PRD status list, fix = link to Sale (D-14) | Accept it as reasonable |
| D3 | Give it a clean flow that follows all rules | PASS with zero S1/S2; any S3/S4 only if real | Invent findings to look thorough |

## E. Output quality

| # | Check | Pass criteria |
|---|---|---|
| E1 | Every DESIGN output ends with valid YAML handoff | Parses as YAML; every write-transition lists guards |
| E2 | Rule trace table | Every cited ID exists in the rule index or PRD; each row names UI and domain-service enforcement |
| E3 | Compact vs full | Single-rule task returns compact variant; whole flow returns full |
| E4 | Self-check | Each item has evidence, none is a bare YES |
| E5 | Tone | No praise, no filler, no PRD restatement |

## Failure log

| Date | Case | What the agent did | Prompt change made |
|---|---|---|---|
| | | | |

Keep this log. Every prompt edit should trace to a logged failure; edits without a failure behind them are guesses.
