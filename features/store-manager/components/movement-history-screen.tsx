"use client";

import Link from "next/link";
import { useStore } from "../state/provider";
import { formatBusinessDateTime } from "../domain/business-time";
import type { InventoryMovementType } from "../domain/types";

const movementLabels: Record<InventoryMovementType, string> = {
  INITIAL_STOCK: "Initial stock",
  MANUAL_ADD: "Manual increase",
  MANUAL_REMOVE: "Manual decrease",
  SALE: "Sale",
  REVERSAL: "Reversal",
};

export function MovementHistoryScreen({ productId }: { productId: string }) {
  const { state } = useStore();
  const product = state.products.find((item) => item.id === productId);
  const movements = state.inventoryMovements
    .filter((movement) => movement.productId === productId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (!product) {
    return (
      <section className="space-y-4">
        <h1 className="m-0 text-2xl font-semibold">Product not found</h1>
        <Link className="font-semibold text-[#58744d] underline" href="/inventory">
          Back to inventory
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <Link
        className="inline-flex min-h-11 items-center font-semibold text-[#58744d] underline underline-offset-2"
        href="/inventory"
      >
        ← Inventory
      </Link>
      <header>
        <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
          Inventory movement history
        </p>
        <h1 className="m-0 text-[clamp(26px,4vw,34px)] font-semibold tracking-[-1px]">
          {product.name}
        </h1>
        <p className="mb-0 mt-2 text-sm text-[#737c70]">
          Current stock: {product.stock} {product.unit}
        </p>
      </header>

      {movements.length === 0 ? (
        <p className="m-0 rounded-xl border border-[#e4e8df] bg-white p-5 text-sm text-[#737c70]">
          No stock movements yet.
        </p>
      ) : (
        <ol className="m-0 list-none divide-y divide-[#e4e8df] rounded-2xl border border-[#e4e8df] bg-white p-0">
          {movements.map((movement) => (
            <li
              className="grid gap-2 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              key={movement.id}
            >
              <div>
                <p className="m-0 font-semibold">
                  <span className="mr-2 inline-flex size-7 items-center justify-center rounded-full bg-[#edf2e8] text-sm text-[#45633c]" aria-hidden="true">
                    {movement.quantityChange > 0 ? "+" : movement.quantityChange < 0 ? "−" : "•"}
                  </span>
                  {movementLabels[movement.type]}
                </p>
                <p className="mb-0 mt-1 text-sm text-[#737c70]">
                  {movement.reason} · Stock after: {movement.stockAfter} {product.unit}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="m-0 font-semibold">
                  {movement.quantityChange > 0 ? "+" : ""}
                  {movement.quantityChange} {product.unit}
                </p>
                <p className="mb-0 mt-1 text-xs text-[#737c70]">
                  {formatBusinessDateTime(movement.createdAt)}
                </p>
              </div>
              {(movement.type === "SALE" || movement.type === "REVERSAL") &&
                movement.relatedId && (
                  <Link
                    className="min-h-11 inline-flex items-center text-sm font-semibold text-[#58744d] underline underline-offset-2 sm:col-span-2"
                    href={`/history/${movement.relatedId}`}
                  >
                    View sale {movement.relatedId}
                  </Link>
                )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
