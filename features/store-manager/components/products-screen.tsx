"use client";

import Link from "next/link";
import { useStore } from "../state/provider";
import { formatCentavos } from "../domain/money";
import { ProductStatusBadge } from "./status-badge";

export function ProductsScreen() {
  const { state } = useStore();
  const products = [...state.products].sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
            Store
          </p>
          <h1 className="m-0 text-[clamp(26px,4vw,34px)] font-semibold tracking-[-1px]">
            Products
          </h1>
          <p className="mb-0 mt-2 text-sm text-[#737c70]">
            Manage the items available in your store.
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#58744d] px-4 font-semibold text-white hover:bg-[#45633c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#688e5a]"
          href="/products/new"
        >
          Add product
        </Link>
      </header>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cfd8c8] bg-white p-8 text-center">
          <h2 className="m-0 text-lg font-semibold">No products yet</h2>
          <p className="mb-5 mt-2 text-sm text-[#737c70]">
            Add your first product to start tracking stock and sales.
          </p>
          <Link
            className="inline-flex min-h-11 items-center rounded-lg bg-[#58744d] px-4 font-semibold text-white hover:bg-[#45633c]"
            href="/products/new"
          >
            Add a product
          </Link>
        </div>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <li key={product.id}>
              <Link
                className="group flex h-full min-h-[132px] flex-col justify-between rounded-2xl border border-[#e4e8df] bg-white p-4 no-underline shadow-[0_2px_8px_rgb(38_48_39_/_3%)] transition hover:border-[#c8d5b9] hover:shadow-[0_8px_24px_rgb(38_48_39_/_8%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#688e5a]"
                href={`/products/${product.id}`}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-[#263027] group-hover:text-[#45633c]">
                      {product.name}
                    </span>
                    <span className="mt-1 block text-xs text-[#737c70]">
                      {product.category || "Uncategorized"}
                    </span>
                  </span>
                  <ProductStatusBadge product={product} />
                </span>
                <span className="mt-5 flex items-end justify-between gap-3">
                  <span className="font-semibold text-[#263027]">
                    {formatCentavos(product.priceCentavos)}
                    <span className="ml-1 text-xs font-normal text-[#737c70]">
                      / {product.unit}
                    </span>
                  </span>
                  <span className="text-right text-xs text-[#737c70]">
                    Stock
                    <span className="mt-0.5 block font-semibold text-[#263027]">
                      {product.stock} {product.unit}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
