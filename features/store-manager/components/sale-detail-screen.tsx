"use client";

import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/app/components/confirm-dialog";
import { formatBusinessDateTime } from "../domain/business-time";
import { getDomainErrorMessage } from "../domain/messages";
import { formatCentavos } from "../domain/money";
import { useStore, createEntityId } from "../state/provider";
import { StatusBadge } from "./status-badge";

export function SaleDetailScreen({ saleId }: { saleId: string }) {
  const { state, execute } = useStore();
  const sale = state.sales.find((item) => item.id === saleId);
  const reversal = state.reversals.find((item) => item.saleId === saleId);
  const [reverseOpen, setReverseOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (!sale) {
    return (
      <section className="space-y-4">
        <h1 className="m-0 text-2xl font-semibold">Sale not found</h1>
        <p className="m-0 text-sm text-[#737c70]">
          This sale is not available in the current demo data.
        </p>
        <Link className="font-semibold text-[#58744d] underline" href="/history">
          Back to history
        </Link>
      </section>
    );
  }

  function reverseSale() {
    if (!sale) return;
    const result = execute({
      type: "sale.reverse",
      id: createEntityId("R"),
      movementIds: sale.lines.map(() => createEntityId("M")),
      saleId: sale.id,
      reason,
      at: new Date().toISOString(),
    });
    if (!result.ok) {
      setError(getDomainErrorMessage(result.error));
      return;
    }
    setReverseOpen(false);
    setReason("");
    setError("");
    setNotice("Sale reversed. Stock restored.");
  }

  const restoredLines = reversal
    ? reversal.lines
    : sale.lines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
      }));

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <Link
        className="inline-flex min-h-11 items-center font-semibold text-[#58744d] underline underline-offset-2"
        href="/history"
      >
        ← Sales history
      </Link>

      <article className="rounded-2xl border border-[#e4e8df] bg-white p-5 shadow-[0_2px_8px_rgb(38_48_39_/_3%)] sm:p-7">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
              Sale details
            </p>
            <h1 className="m-0 text-[clamp(26px,4vw,34px)] font-semibold tracking-[-1px]">
              {sale.id}
            </h1>
            <p className="mb-0 mt-2 text-sm text-[#737c70]">
              {formatBusinessDateTime(sale.createdAt)}
            </p>
          </div>
          <StatusBadge status={sale.status} />
        </header>

        {notice && (
          <p className="mb-0 mt-5 rounded-lg bg-[#edf2e8] p-3 text-sm text-[#45633c]" role="status">
            {notice}
          </p>
        )}

        <section className="mt-6 border-t border-[#e4e8df] pt-4" aria-label="Items sold">
          <h2 className="m-0 text-sm font-semibold">Items</h2>
          <ul className="m-0 mt-2 list-none divide-y divide-[#e4e8df] p-0">
            {sale.lines.map((line) => (
              <li
                className="flex justify-between gap-4 py-3 text-sm"
                key={line.productId}
              >
                <span className="min-w-0">
                  <span className="block font-semibold">{line.productName}</span>
                  <span className="mt-1 block text-xs text-[#737c70]">
                    {line.quantity} {line.unit} × {formatCentavos(line.unitPriceCentavos)}
                  </span>
                </span>
                <span className="shrink-0 font-semibold">
                  {formatCentavos(line.quantity * line.unitPriceCentavos)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-[#e4e8df] pt-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-[#737c70]">Total</dt>
            <dd className="mb-0 mt-1 font-semibold">
              {formatCentavos(sale.totalCentavos)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#737c70]">Cash received</dt>
            <dd className="mb-0 mt-1 font-semibold">
              {formatCentavos(sale.cashReceivedCentavos)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#737c70]">Change</dt>
            <dd className="mb-0 mt-1 font-semibold">
              {formatCentavos(sale.changeCentavos)}
            </dd>
          </div>
        </dl>

        {reversal && (
          <section className="mt-6 rounded-xl border border-[#e0e8da] bg-[#f7f8f5] p-4" aria-labelledby="reversal-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="reversal-heading" className="m-0 text-base font-semibold">
                Reversal
              </h2>
              <p className="m-0 text-xs text-[#737c70]">
                {formatBusinessDateTime(reversal.createdAt)}
              </p>
            </div>
            <p className="mb-0 mt-2 text-sm text-[#59615a]">
              Reason: {reversal.reason}
            </p>
            <ul className="m-0 mt-3 list-none space-y-1 p-0 text-sm">
              {restoredLines.map((line) => {
                const saleLine = sale.lines.find(
                  (item) => item.productId === line.productId,
                );
                const product = state.products.find(
                  (item) => item.id === line.productId,
                );
                return (
                  <li key={line.productId}>
                    {saleLine?.productName ?? product?.name ?? "Product"} +{line.quantity}{" "}
                    {saleLine?.unit ?? product?.unit}
                    {product?.status === "INACTIVE" && (
                      <span className="mt-1 block text-xs text-[#79500f]">
                        {product.name} is inactive. Stock is restored but it still can&apos;t be sold.
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {sale.status === "COMPLETED" && (
          <div className="mt-6 border-t border-[#e4e8df] pt-5">
            <button
              className="min-h-11 rounded-lg border border-[#b45a50] px-4 font-semibold text-[#873b3b] hover:bg-[#fbeaea]"
              type="button"
              onClick={() => {
                setError("");
                setReverseOpen(true);
              }}
            >
              Reverse sale
            </button>
          </div>
        )}
      </article>

      <ConfirmDialog
        open={reverseOpen}
        title={`Reverse sale ${sale.id}?`}
        description="This can only be done once and cannot be undone. The sale stays on record as reversed."
        confirmLabel="Reverse sale"
        destructive
        onCancel={() => setReverseOpen(false)}
        onConfirm={reverseSale}
      >
        <div className="space-y-4">
          <div className="rounded-lg bg-[#f7f8f5] p-3">
            <p className="m-0 text-sm font-semibold">Stock will be restored:</p>
            <ul className="m-0 mt-2 list-disc pl-5 text-sm text-[#59615a]">
              {sale.lines.map((line) => (
                <li key={line.productId}>
                  {line.productName} +{line.quantity} {line.unit}
                </li>
              ))}
            </ul>
          </div>
          <p className="m-0 text-xs text-[#737c70]">
            Assumes all items are returned and resellable.
          </p>
          <label className="block space-y-1.5">
            <span className="block text-sm font-semibold">Reason *</span>
            <input
              autoFocus
              className="min-h-12 w-full rounded-lg border border-[#cfd8c8] px-3 text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "reversal-reason-error" : undefined}
              placeholder="Why is this sale being reversed?"
            />
          </label>
          {error && (
            <p id="reversal-reason-error" className="m-0 text-sm text-[#873b3b]" role="alert">
              {error}
            </p>
          )}
        </div>
      </ConfirmDialog>
    </section>
  );
}
