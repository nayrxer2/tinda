"use client";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import Link from "next/link";
import { useState } from "react";
import { getDomainErrorMessage } from "../domain/messages";
import { createEntityId } from "../domain/ids";
import { parsePositiveWholeNumber } from "../domain/input";
import { useStore } from "../state/provider";
import { ProductStatusBadge } from "./status-badge";

type Direction = "ADD" | "REMOVE";

export function InventoryScreen({
  lowStockOnly,
  selectedProductId,
}: {
  lowStockOnly: boolean;
  selectedProductId?: string;
}) {
  const { state, execute } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [direction, setDirection] = useState<Direction>("ADD");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const products = [...state.products]
    .filter((product) => {
      if (!lowStockOnly) return true;
      return (
        product.status === "ACTIVE" &&
        product.stock > 0 &&
        product.stock <= product.lowStockThreshold
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const selectedProduct = state.products.find(
    (product) => product.id === selectedId,
  );
  const quantityNumber = parsePositiveWholeNumber(quantity);
  const stockAfter =
    selectedProduct && quantityNumber !== null && quantityNumber > 0
      ? selectedProduct.stock +
        (direction === "ADD" ? quantityNumber : -quantityNumber)
      : null;

  function openAdjustment(productId: string) {
    setSelectedId(productId);
    setDirection("ADD");
    setQuantity("");
    setReason("");
    setError("");
  }

  function closeAdjustment() {
    setSelectedId(null);
    setError("");
  }

  function saveAdjustment() {
    if (!selectedProduct) return;
    if (
      quantityNumber === null ||
      !Number.isSafeInteger(quantityNumber) ||
      quantityNumber <= 0
    ) {
      setError("Enter a whole number greater than 0.");
      return;
    }

    const parsedQuantity = quantityNumber;
    const previousStock = selectedProduct.stock;
    const result = execute({
      type: "inventory.adjust",
      id: createEntityId("M"),
      at: new Date().toISOString(),
      productId: selectedProduct.id,
      direction,
      quantity: parsedQuantity,
      reason,
    });

    if (!result.ok) {
      setError(getDomainErrorMessage(result.error));
      return;
    }

    const nextStock =
      previousStock + (direction === "ADD" ? parsedQuantity : -parsedQuantity);
    setNotice(`Stock updated: ${previousStock} → ${nextStock} ${selectedProduct.unit}.`);
    closeAdjustment();
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
            Store
          </p>
          <h1 className="m-0 text-[clamp(26px,4vw,34px)] font-semibold tracking-[-1px]">
            Inventory
          </h1>
          <p className="mb-0 mt-2 text-sm text-[#737c70]">
            Stock changes are recorded with a reason.
          </p>
        </div>
        {lowStockOnly && (
          <Link
            className="inline-flex min-h-11 items-center rounded-lg border border-[#dfe5dc] px-4 font-semibold text-[#465642] hover:bg-white"
            href="/inventory"
          >
            Show all products
          </Link>
        )}
      </header>

      {notice && (
        <p className="m-0 rounded-lg bg-[#edf2e8] p-3 text-sm text-[#45633c]" role="status">
          {notice}
        </p>
      )}

      {!state.products.length ? (
        <div className="rounded-2xl border border-dashed border-[#cfd8c8] bg-white p-8 text-center">
          <h2 className="m-0 text-lg font-semibold">Add a product first</h2>
          <p className="mb-5 mt-2 text-sm text-[#737c70]">
            Products need to exist before you can track their stock.
          </p>
          <Link
            className="inline-flex min-h-11 items-center rounded-lg bg-[#58744d] px-4 font-semibold text-white"
            href="/products/new"
          >
            Add product
          </Link>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-[#dce6d5] bg-white p-6 text-center">
          <span className="text-2xl text-[#58744d]" aria-hidden="true">✓</span>
          <h2 className="mb-0 mt-2 text-lg font-semibold">All stocked</h2>
          <p className="mb-0 mt-1 text-sm text-[#737c70]">
            No active products are low on stock.
          </p>
        </div>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            return (
              <li key={product.id}>
                <article
                  id={product.id}
                  className={`rounded-2xl border bg-white p-4 shadow-[0_2px_8px_rgb(38_48_39_/_3%)] ${
                    selectedProductId === product.id
                      ? "border-[#688e5a] ring-2 ring-[#688e5a]/20"
                      : "border-[#e4e8df]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="m-0 truncate text-base font-semibold">
                        {product.name}
                      </h2>
                      <p className="mb-0 mt-1 text-sm text-[#737c70]">
                        {product.stock} {product.unit}
                      </p>
                    </div>
                    <ProductStatusBadge product={product} />
                  </div>
                  <p className="mb-0 mt-3 text-xs text-[#737c70]">
                    Low-stock threshold: {product.lowStockThreshold} {product.unit}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      className="min-h-11 rounded-lg bg-[#edf2e8] px-3 text-sm font-semibold text-[#45633c] hover:bg-[#dfe8d8]"
                      type="button"
                      onClick={() => openAdjustment(product.id)}
                    >
                      Adjust stock
                    </button>
                    <Link
                      className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#58744d] underline underline-offset-2"
                      href={`/inventory/${product.id}`}
                    >
                      Movement history
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(selectedProduct)}
        title={`Adjust stock${selectedProduct ? ` · ${selectedProduct.name}` : ""}`}
        description={
          selectedProduct
            ? `Current stock: ${selectedProduct.stock} ${selectedProduct.unit}.`
            : undefined
        }
        confirmLabel="Save adjustment"
        confirmDisabled={Boolean(error)}
        onCancel={closeAdjustment}
        onConfirm={saveAdjustment}
      >
        {selectedProduct && (
          <div className="space-y-4">
            {error && (
              <p className="m-0 rounded-lg bg-[#fbeaea] p-3 text-sm text-[#873b3b]" role="alert">
                {error}
              </p>
            )}
            <fieldset className="grid grid-cols-2 gap-2 border-0 p-0">
              <legend className="sr-only">Adjustment direction</legend>
              {(["ADD", "REMOVE"] as const).map((value) => (
                <button
                  className={`min-h-11 rounded-lg border font-semibold ${
                    direction === value
                      ? "border-[#688e5a] bg-[#edf2e8] text-[#45633c]"
                      : "border-[#dfe5dc] text-[#59615a] hover:bg-[#f7f8f5]"
                  }`}
                  key={value}
                  type="button"
                  aria-pressed={direction === value}
                  onClick={() => {
                    setDirection(value);
                    setError("");
                  }}
                >
                  {value === "ADD" ? "Add stock" : "Remove stock"}
                </button>
              ))}
            </fieldset>
            <label className="block space-y-1.5">
              <span className="block text-sm font-semibold">Quantity *</span>
              <input
                autoFocus
                className="min-h-12 w-full rounded-lg border border-[#cfd8c8] px-3 text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
                inputMode="numeric"
                value={quantity}
                onChange={(event) => {
                  setQuantity(event.target.value);
                  setError("");
                }}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="block text-sm font-semibold">Reason *</span>
              <input
                className="min-h-12 w-full rounded-lg border border-[#cfd8c8] px-3 text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setError("");
                }}
                placeholder="e.g. Received stock"
              />
            </label>
            <p className="m-0 rounded-lg bg-[#f7f8f5] p-3 text-sm text-[#465642]" aria-live="polite">
              {stockAfter !== null && stockAfter >= 0
                ? `Stock after: ${stockAfter} ${selectedProduct.unit}`
                : stockAfter !== null
                  ? `Can't remove ${quantityNumber}. Only ${selectedProduct.stock} in stock.`
                  : `Stock after: —`}
            </p>
          </div>
        )}
      </ConfirmDialog>
    </section>
  );
}
