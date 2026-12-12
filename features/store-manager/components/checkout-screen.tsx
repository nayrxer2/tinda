"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/app/components/confirm-dialog";
import { getDomainErrorMessage } from "../domain/messages";
import {
  getCartLineTotal,
  getCheckoutTotal,
  getCurrentCheckout,
} from "../domain/operations";
import { formatCentavos } from "../domain/money";
import { useStore, createEntityId } from "../state/provider";
import type { CartLine } from "../domain/types";

function parseQuantity(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const quantity = Number(trimmed);
  return Number.isSafeInteger(quantity) && quantity > 0 ? quantity : null;
}

function getLineError(
  state: ReturnType<typeof useStore>["state"],
  line: CartLine,
  quantity: number | null,
): string | null {
  if (quantity === null) return "Enter a whole number greater than 0.";

  const product = state.products.find((item) => item.id === line.productId);
  if (!product) return "This product is no longer available.";
  if (product.status !== "ACTIVE") {
    return "No longer available. This product is inactive.";
  }
  if (product.stock === 0) return "Out of stock. Remove this item to continue.";
  if (quantity > product.stock) {
    return `Only ${product.stock} available. You requested ${quantity}.`;
  }
  return null;
}

export function CheckoutScreen({
  priceUpdated = false,
  reviewRequired = false,
}: {
  priceUpdated?: boolean;
  reviewRequired?: boolean;
}) {
  const router = useRouter();
  const { state, execute } = useStore();
  const checkout = getCurrentCheckout(state);
  const [search, setSearch] = useState("");
  const [quantityInputs, setQuantityInputs] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [removedLine, setRemovedLine] = useState<CartLine | null>(null);

  const activeProducts = state.products
    .filter((product) => product.status === "ACTIVE")
    .filter((product) =>
      product.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  const lineErrors = new Map<string, string>();
  const effectiveQuantities = new Map<string, number | null>();

  checkout?.lines.forEach((line) => {
    const raw = quantityInputs[line.productId] ?? String(line.quantity);
    const quantity = parseQuantity(raw);
    effectiveQuantities.set(line.productId, quantity);
    const error = getLineError(state, line, quantity);
    if (error) lineErrors.set(line.productId, error);
  });

  const totalCentavos = getCheckoutTotal(checkout, state);
  const canContinue =
    Boolean(checkout?.lines.length) &&
    lineErrors.size === 0 &&
    totalCentavos !== null;

  function addProduct(productId: string) {
    const result = execute({
      type: "cart.add",
      checkoutId: createEntityId("C"),
      at: new Date().toISOString(),
      productId,
    });
    setActionError(result.ok ? "" : getDomainErrorMessage(result.error));
  }

  function setLineQuantity(productId: string, value: string) {
    setQuantityInputs((current) => ({ ...current, [productId]: value }));
    setActionError("");
    const quantity = parseQuantity(value);
    if (quantity !== null) {
      const result = execute({
        type: "cart.set-quantity",
        productId,
        quantity,
      });
      if (!result.ok) setActionError(getDomainErrorMessage(result.error));
    }
  }

  function removeLine(line: CartLine) {
    const result = execute({ type: "cart.remove", productId: line.productId });
    if (!result.ok) {
      setActionError(getDomainErrorMessage(result.error));
      return;
    }
    setRemovedLine(line);
    setQuantityInputs((current) => {
      const next = { ...current };
      delete next[line.productId];
      return next;
    });
  }

  function undoRemove() {
    if (!removedLine) return;
    const result = execute({
      type: "cart.restore-line",
      checkoutId: createEntityId("C"),
      at: new Date().toISOString(),
      line: removedLine,
    });
    if (!result.ok) {
      setActionError(getDomainErrorMessage(result.error));
    } else {
      setActionError("");
      setRemovedLine(null);
    }
  }

  function cancelCheckout() {
    execute({ type: "checkout.cancel", at: new Date().toISOString() });
    setCancelOpen(false);
    setQuantityInputs({});
    setRemovedLine(null);
    router.replace("/sell");
  }

  function continueToPayment() {
    if (!canContinue) return;
    router.push("/sell/payment");
  }

  const invalidCount = lineErrors.size;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
            Checkout
          </p>
          <h1 className="m-0 text-[clamp(26px,4vw,34px)] font-semibold tracking-[-1px]">
            Sell
          </h1>
          <p className="mb-0 mt-2 text-sm text-[#737c70]">
            Add products to the cart, then take full cash payment.
          </p>
        </div>
        {checkout && (
          <span className="inline-flex min-h-8 items-center rounded-full bg-[#edf2e8] px-3 text-xs font-semibold text-[#45633c]">
            {checkout.lines.length}{" "}
            {checkout.lines.length === 1 ? "item" : "items"} in cart
          </span>
        )}
      </header>

      {priceUpdated && (
        <p className="m-0 rounded-lg bg-[#fff2dc] p-3 text-sm text-[#79500f]" role="status">
          A price changed. Review the updated cart total before confirming again.
        </p>
      )}
      {reviewRequired && (
        <p className="m-0 rounded-lg bg-[#fff2dc] p-3 text-sm text-[#79500f]" role="status">
          Stock or product status changed. Review the item messages below.
        </p>
      )}
      {actionError && (
        <p className="m-0 rounded-lg bg-[#fbeaea] p-3 text-sm text-[#873b3b]" role="alert">
          {actionError}
        </p>
      )}
      {removedLine && (
        <p className="m-0 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#edf2e8] p-3 text-sm text-[#45633c]" role="status">
          Item removed from the cart.
          <button
            className="min-h-11 rounded-lg px-3 font-semibold underline underline-offset-2"
            type="button"
            onClick={undoRemove}
          >
            Undo
          </button>
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <section className="rounded-2xl border border-[#e4e8df] bg-white p-4 sm:p-5">
          <h2 className="m-0 text-lg font-semibold">Add item</h2>
          <label className="mt-4 block">
            <span className="sr-only">Search products</span>
            <input
              className="min-h-12 w-full rounded-lg border border-[#cfd8c8] px-3 text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products"
            />
          </label>

          {activeProducts.length === 0 ? (
            <div className="mt-4 rounded-xl bg-[#f7f8f5] p-4 text-sm text-[#737c70]">
              {state.products.some((product) => product.status === "ACTIVE")
                ? "No products match your search."
                : "Add an active product before starting a sale."}
              {!state.products.some((product) => product.status === "ACTIVE") && (
                <Link
                  className="ml-1 font-semibold text-[#58744d] underline"
                  href="/products/new"
                >
                  Add product
                </Link>
              )}
            </div>
          ) : (
            <ul className="mt-3 m-0 max-h-[460px] list-none divide-y divide-[#e4e8df] overflow-y-auto p-0">
              {activeProducts.map((product) => {
                const outOfStock = product.stock === 0;
                return (
                  <li
                    className="flex items-center justify-between gap-3 py-3"
                    key={product.id}
                  >
                    <div className="min-w-0">
                      <p className="m-0 truncate font-semibold">{product.name}</p>
                      <p className="mb-0 mt-1 text-xs text-[#737c70]">
                        {formatCentavos(product.priceCentavos)} / {product.unit}
                        {" · "}
                        {outOfStock
                          ? "Out of stock"
                          : `${product.stock} available`}
                      </p>
                    </div>
                    <button
                      className="min-h-11 min-w-11 shrink-0 rounded-lg border border-[#dfe5dc] px-3 font-semibold text-[#45633c] hover:bg-[#edf2e8] disabled:cursor-not-allowed disabled:opacity-50"
                      type="button"
                      disabled={outOfStock}
                      aria-label={
                        outOfStock
                          ? `${product.name}, out of stock`
                          : `Add ${product.name} to cart`
                      }
                      onClick={() => addProduct(product.id)}
                    >
                      {outOfStock ? "Out" : "Add"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#e4e8df] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="m-0 text-lg font-semibold">Cart</h2>
            <span className="text-xs text-[#737c70]">
              {checkout?.lines.length ?? 0}{" "}
              {(checkout?.lines.length ?? 0) === 1 ? "item" : "items"}
            </span>
          </div>

          {!checkout || checkout.lines.length === 0 ? (
            <div className="mt-4 rounded-xl bg-[#f7f8f5] p-5 text-center">
              <p className="m-0 font-semibold">Cart is empty</p>
              <p className="mb-0 mt-1 text-sm text-[#737c70]">
                Add an item to start a checkout.
              </p>
            </div>
          ) : (
            <ul className="mt-3 m-0 list-none divide-y divide-[#e4e8df] p-0">
              {checkout.lines.map((line) => {
                const product = state.products.find(
                  (item) => item.id === line.productId,
                );
                const rawQuantity =
                  quantityInputs[line.productId] ?? String(line.quantity);
                const quantity =
                  effectiveQuantities.get(line.productId) ?? null;
                const error = lineErrors.get(line.productId);
                const lineTotal =
                  quantity === null
                    ? null
                    : getCartLineTotal({ ...line, quantity }, state);
                const priceChanged =
                  product && product.priceCentavos !== line.unitPriceCentavos;

                return (
                  <li className="py-4" key={line.productId}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="m-0 truncate font-semibold">
                          {product?.name ?? "Unavailable product"}
                        </p>
                        <p className="mb-0 mt-1 text-xs text-[#737c70]">
                          {formatCentavos(line.unitPriceCentavos)} / {product?.unit ?? "item"}
                        </p>
                      </div>
                      <p className="m-0 shrink-0 text-right font-semibold">
                        {lineTotal === null ? "—" : formatCentavos(lineTotal)}
                      </p>
                    </div>

                    {priceChanged && product && (
                      <p className="mb-0 mt-2 text-xs text-[#79500f]">
                        Price updated to {formatCentavos(product.priceCentavos)}. It will be confirmed before the sale.
                      </p>
                    )}
                    {error && (
                      <p className="mb-0 mt-2 text-sm text-[#873b3b]" role="alert">
                        <span aria-hidden="true">!</span> {error}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          className="grid size-11 place-items-center rounded-lg border border-[#dfe5dc] text-lg font-semibold hover:bg-[#f7f8f5]"
                          type="button"
                          aria-label={`Decrease ${product?.name ?? "item"} quantity`}
                          onClick={() =>
                            setLineQuantity(
                              line.productId,
                              String(Math.max(1, (quantity ?? line.quantity) - 1)),
                            )
                          }
                        >
                          −
                        </button>
                        <label>
                          <span className="sr-only">
                            Quantity of {product?.name ?? "item"}
                          </span>
                          <input
                            className="h-11 w-16 rounded-lg border border-[#cfd8c8] text-center text-base outline-none focus:border-[#688e5a] focus:ring-2 focus:ring-[#688e5a]/20"
                            inputMode="numeric"
                            value={rawQuantity}
                            aria-invalid={Boolean(error)}
                            onChange={(event) =>
                              setLineQuantity(line.productId, event.target.value)
                            }
                          />
                        </label>
                        <button
                          className="grid size-11 place-items-center rounded-lg border border-[#dfe5dc] text-lg font-semibold hover:bg-[#f7f8f5]"
                          type="button"
                          aria-label={`Increase ${product?.name ?? "item"} quantity`}
                          onClick={() =>
                            setLineQuantity(
                              line.productId,
                              String((quantity ?? line.quantity) + 1),
                            )
                          }
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="min-h-11 rounded-lg px-3 text-sm font-semibold text-[#873b3b] underline underline-offset-2 hover:bg-[#fbeaea]"
                        type="button"
                        onClick={() => removeLine(line)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {checkout && (
        <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-[4] rounded-2xl border border-[#dfe5dc] bg-white p-4 shadow-[0_8px_24px_rgb(38_48_39_/_12%)] md:bottom-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:p-5">
          <div>
            <p className="m-0 text-xs text-[#737c70]">Total</p>
            <p className="m-0 break-all text-2xl font-bold tracking-[-0.5px]">
              {totalCentavos === null
                ? "Review cart items"
                : formatCentavos(totalCentavos)}
            </p>
            {invalidCount > 0 && (
              <p className="mb-0 mt-1 text-sm text-[#873b3b]" role="status">
                Fix {invalidCount} {invalidCount === 1 ? "item" : "items"} to continue.
              </p>
            )}
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:mt-0 sm:min-w-[220px]">
            <button
              className="min-h-12 rounded-lg bg-[#58744d] px-5 font-semibold text-white hover:bg-[#45633c] disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              disabled={!canContinue}
              onClick={continueToPayment}
            >
              Continue to payment
            </button>
            <button
              className="min-h-11 rounded-lg px-4 text-sm font-semibold text-[#873b3b] hover:bg-[#fbeaea]"
              type="button"
              onClick={() => setCancelOpen(true)}
            >
              Cancel checkout
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this checkout?"
        description={`${
          checkout?.lines.length ?? 0
        } items will be discarded. Stock is not affected.`}
        confirmLabel="Cancel checkout"
        destructive
        onCancel={() => setCancelOpen(false)}
        onConfirm={cancelCheckout}
      />
    </section>
  );
}
