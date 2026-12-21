"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { getDomainErrorMessage } from "../domain/messages";
import { getCheckoutTotal, getCurrentCheckout } from "../domain/operations";
import { formatCentavos, parsePesoInputToCentavos } from "../domain/money";
import { createEntityId } from "../domain/ids";
import { useStore } from "../state/provider";

export function PaymentScreen() {
  const router = useRouter();
  const { state, execute } = useStore();
  const checkout = getCurrentCheckout(state);
  const totalCentavos = getCheckoutTotal(checkout, state);
  const [cashInput, setCashInput] = useState("");
  const [error, setError] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submitLock = useRef(false);
  const cashReceivedCentavos = parsePesoInputToCentavos(cashInput);
  const cashShort =
    totalCentavos !== null &&
    cashReceivedCentavos !== null &&
    cashReceivedCentavos < totalCentavos;
  const changeCentavos =
    totalCentavos !== null &&
    cashReceivedCentavos !== null &&
    cashReceivedCentavos >= totalCentavos
      ? cashReceivedCentavos - totalCentavos
      : null;
  const stalePrice = checkout?.lines.some((line) => {
    const product = state.products.find((item) => item.id === line.productId);
    return product && product.priceCentavos !== line.unitPriceCentavos;
  });
  const canConfirm =
    Boolean(checkout?.lines.length) &&
    totalCentavos !== null &&
    cashReceivedCentavos !== null &&
    cashReceivedCentavos >= totalCentavos &&
    !submitting;

  function cancelCheckout() {
    execute({ type: "checkout.cancel", at: new Date().toISOString() });
    setCancelOpen(false);
    router.replace("/sell");
  }

  function confirmSale() {
    if (submitLock.current || !checkout || totalCentavos === null) return;
    if (cashReceivedCentavos === null) {
      setError("Enter a valid cash amount.");
      return;
    }
    if (cashReceivedCentavos < totalCentavos) {
      setError(
        getDomainErrorMessage({
          code: "checkout.cash.short",
          params: { shortfallCentavos: totalCentavos - cashReceivedCentavos },
        }),
      );
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setError("");

    const result = execute({
      type: "sale.complete",
      id: createEntityId("S"),
      movementIds: checkout.lines.map(() => createEntityId("M")),
      at: new Date().toISOString(),
      cashReceivedCentavos,
    });

    if (!result.ok) {
      submitLock.current = false;
      setSubmitting(false);
      if (result.error.code === "checkout.price.changed") {
        const refreshed = execute({ type: "cart.refresh-prices" });
        if (!refreshed.ok) {
          setError(getDomainErrorMessage(refreshed.error));
          return;
        }
        router.replace("/sell?updated=1");
        return;
      }
      if (
        result.error.code === "checkout.stock.insufficient" ||
        result.error.code === "checkout.product.inactive" ||
        result.error.code === "checkout.product.out-of-stock"
      ) {
        router.replace("/sell?review=1");
        return;
      }
      setError(getDomainErrorMessage(result.error));
      return;
    }

    router.push("/sell/confirmation");
  }

  if (!checkout || checkout.lines.length === 0) {
    return (
      <section className="space-y-4">
        <h1 className="m-0 text-2xl font-semibold">No checkout in progress</h1>
        <p className="m-0 text-sm text-[#737c70]">
          Add items to a cart before taking payment.
        </p>
        <Link
          className="inline-flex min-h-11 items-center rounded-lg bg-[#58744d] px-4 font-semibold text-white"
          href="/sell"
        >
          Back to Sell
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-xl space-y-5">
      <header>
        <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
          Checkout
        </p>
        <h1 className="m-0 text-[clamp(26px,4vw,34px)] font-semibold tracking-[-1px]">
          Payment
        </h1>
      </header>

      <div className="rounded-2xl border border-[#e4e8df] bg-white p-5 sm:p-7">
        <p className="m-0 text-sm text-[#737c70]">Total due</p>
        <p className="mb-0 mt-1 break-all text-4xl font-bold tracking-[-1px]">
          {totalCentavos === null
            ? "Review cart"
            : formatCentavos(totalCentavos)}
        </p>

        {stalePrice && (
          <p className="mb-0 mt-3 rounded-lg bg-[#fff2dc] p-3 text-sm text-[#79500f]" role="status">
            A product price changed while this cart was open. Confirming will update the cart and ask you to review the new total.
          </p>
        )}
        {totalCentavos === null && (
          <p className="mb-0 mt-3 rounded-lg bg-[#fbeaea] p-3 text-sm text-[#873b3b]" role="alert">
            A cart item is no longer available or exceeds stock. Go back to the cart to fix it.
          </p>
        )}

        <label className="mt-6 block space-y-1.5">
          <span className="block text-sm font-semibold">Cash received *</span>
          <span className="flex min-h-14 items-center rounded-lg border border-[#cfd8c8] focus-within:border-[#688e5a] focus-within:ring-2 focus-within:ring-[#688e5a]/20">
            <span className="pl-3 text-sm text-[#737c70]" aria-hidden="true">₱</span>
            <input
              className="min-w-0 flex-1 border-0 bg-transparent px-2 text-lg outline-none"
              inputMode="decimal"
              value={cashInput}
              onChange={(event) => {
                setCashInput(event.target.value);
                setError("");
              }}
              onBlur={() => {
                const parsed = parsePesoInputToCentavos(cashInput);
                if (parsed !== null) {
                  setCashInput(`${Math.floor(parsed / 100)}.${String(parsed % 100).padStart(2, "0")}`);
                }
              }}
              aria-invalid={Boolean(error || cashShort)}
              aria-describedby={error ? "cash-error" : "cash-hint"}
              autoComplete="off"
              required
            />
          </span>
          <span id="cash-hint" className="block text-xs text-[#737c70]">
            Cash only. Enter the full amount received.
          </span>
        </label>

        {error && (
          <p id="cash-error" className="mb-0 mt-2 text-sm text-[#873b3b]" role="alert">
            {error}
          </p>
        )}
        {cashShort && !error && (
          <p className="mb-0 mt-2 text-sm text-[#873b3b]" role="status">
            <span aria-hidden="true">!</span>{" "}
            {getDomainErrorMessage({
              code: "checkout.cash.short",
              params: { shortfallCentavos: totalCentavos - (cashReceivedCentavos ?? 0) },
            })}
          </p>
        )}

        <div className="mt-6 rounded-xl bg-[#f7f8f5] p-4" aria-live="polite">
          <p className="m-0 text-sm text-[#59615a]">Change</p>
          <p className="mb-0 mt-1 break-all text-3xl font-bold tracking-[-0.5px] text-[#45633c]">
            {changeCentavos === null ? "—" : formatCentavos(changeCentavos)}
          </p>
          {cashInput && cashReceivedCentavos === null && (
            <p className="mb-0 mt-2 text-sm text-[#873b3b]">
              Enter a valid amount with at most 2 decimal places.
            </p>
          )}
        </div>
      </div>

      <div className="sticky bottom-0 z-[4] rounded-2xl border border-[#dfe5dc] bg-white p-4 shadow-[0_8px_24px_rgb(38_48_39_/_12%)]">
        {!canConfirm && (
          <p className="mb-3 text-sm text-[#873b3b]" role="status">
            {totalCentavos === null
              ? "Fix the cart before confirming."
              : cashReceivedCentavos === null
                ? "Enter the cash received to continue."
                : "Cash is short. Add enough to cover the total."}
          </p>
        )}
        <button
          className="min-h-12 w-full rounded-lg bg-[#58744d] px-5 font-semibold text-white hover:bg-[#45633c] disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          disabled={!canConfirm}
          onClick={confirmSale}
        >
          {submitting ? "Confirming…" : "Confirm sale"}
        </button>
        <button
          className="mt-2 min-h-11 w-full rounded-lg px-4 text-sm font-semibold text-[#873b3b] hover:bg-[#fbeaea]"
          type="button"
          onClick={() => setCancelOpen(true)}
        >
          Cancel checkout
        </button>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this checkout?"
        description={`${checkout.lines.length} items will be discarded. Stock is not affected.`}
        confirmLabel="Cancel checkout"
        destructive
        onCancel={() => setCancelOpen(false)}
        onConfirm={cancelCheckout}
      />
    </section>
  );
}
