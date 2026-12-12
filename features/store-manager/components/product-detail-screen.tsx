"use client";

import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/app/components/confirm-dialog";
import { formatCentavos } from "../domain/money";
import { useStore } from "../state/provider";
import { ProductStatusBadge } from "./status-badge";

export function ProductDetailScreen({ productId }: { productId: string }) {
  const { state, execute } = useStore();
  const product = state.products.find((item) => item.id === productId);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const [notice, setNotice] = useState("");

  if (!product) {
    return (
      <section className="space-y-4">
        <h1 className="m-0 text-2xl font-semibold">Product not found</h1>
        <p className="m-0 text-sm text-[#737c70]">
          This product is not available in the current demo data.
        </p>
        <Link className="font-semibold text-[#58744d] underline" href="/products">
          Back to products
        </Link>
      </section>
    );
  }

  function setStatus(status: "ACTIVE" | "INACTIVE") {
    if (!product) return;
    const result = execute({
      type: "product.set-status",
      productId: product.id,
      status,
      at: new Date().toISOString(),
    });
    if (!result.ok) {
      setNotice("This product could not be updated. Try again.");
      return;
    }
    setConfirmDeactivate(false);
    setNotice(
      status === "INACTIVE"
        ? `${product.name} is inactive. Stock and history are kept.`
        : `${product.name} is active and available for sale.`,
    );
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <Link
        className="inline-flex min-h-11 items-center font-semibold text-[#58744d] underline underline-offset-2"
        href="/products"
      >
        ← Products
      </Link>

      <article className="rounded-2xl border border-[#e4e8df] bg-white p-5 shadow-[0_2px_8px_rgb(38_48_39_/_3%)] sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
              {product.category || "Uncategorized"}
            </p>
            <h1 className="m-0 text-[clamp(26px,4vw,34px)] font-semibold tracking-[-1px]">
              {product.name}
            </h1>
            <div className="mt-3">
              <ProductStatusBadge product={product} />
            </div>
          </div>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#58744d] px-4 font-semibold text-white hover:bg-[#45633c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#688e5a]"
            href={`/products/${product.id}/edit`}
          >
            Edit product
          </Link>
        </div>

        <dl className="mt-7 grid gap-4 border-t border-[#e4e8df] pt-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[#737c70]">Selling price</dt>
            <dd className="mb-0 mt-1 text-xl font-semibold">
              {formatCentavos(product.priceCentavos)}
              <span className="ml-1 text-sm font-normal text-[#737c70]">
                / {product.unit}
              </span>
            </dd>
            <p className="mb-0 mt-1 text-xs text-[#737c70]">
              Past sales keep their original price.
            </p>
          </div>
          <div>
            <dt className="text-xs text-[#737c70]">Current stock</dt>
            <dd className="mb-0 mt-1 text-xl font-semibold">
              {product.stock} {product.unit}
            </dd>
            <Link
              className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-[#58744d] underline underline-offset-2"
              href={`/inventory?product=${product.id}`}
            >
              Manage in Inventory
            </Link>
          </div>
          <div>
            <dt className="text-xs text-[#737c70]">Low-stock threshold</dt>
            <dd className="mb-0 mt-1 font-semibold">
              {product.lowStockThreshold} {product.unit}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#737c70]">Product ID</dt>
            <dd className="mb-0 mt-1 font-mono text-sm">{product.id}</dd>
          </div>
        </dl>

        {notice && (
          <p
            className="mb-0 mt-5 rounded-lg bg-[#edf2e8] p-3 text-sm text-[#45633c]"
            role="status"
          >
            {notice}
          </p>
        )}

        <div className="mt-6 border-t border-[#e4e8df] pt-5">
          {product.status === "ACTIVE" ? (
            <button
              className="min-h-11 rounded-lg border border-[#b45a50] px-4 font-semibold text-[#873b3b] hover:bg-[#fbeaea]"
              type="button"
              onClick={() => setConfirmDeactivate(true)}
            >
              Deactivate product
            </button>
          ) : (
            <button
              className="min-h-11 rounded-lg border border-[#58744d] px-4 font-semibold text-[#45633c] hover:bg-[#edf2e8]"
              type="button"
              onClick={() => setStatus("ACTIVE")}
            >
              Reactivate product
            </button>
          )}
        </div>
      </article>

      <ConfirmDialog
        open={confirmDeactivate}
        title={`Deactivate ${product.name}?`}
        description="This product will no longer be available for sale. Stock and history are kept."
        confirmLabel="Deactivate"
        destructive
        onCancel={() => setConfirmDeactivate(false)}
        onConfirm={() => setStatus("INACTIVE")}
      />
    </section>
  );
}
