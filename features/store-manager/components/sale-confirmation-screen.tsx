"use client";

import Link from "next/link";
import { useStore } from "../state/provider";
import { formatCentavos } from "../domain/money";

export function SaleConfirmationScreen() {
  const { state } = useStore();
  const sale = state.sales.find((item) => item.id === state.lastSaleId);

  if (!sale) {
    return (
      <section className="space-y-4">
        <h1 className="m-0 text-2xl font-semibold">No recent sale</h1>
        <p className="m-0 text-sm text-[#737c70]">
          This confirmation is only available until the demo data resets.
        </p>
        <Link
          className="inline-flex min-h-11 items-center rounded-lg bg-[#58744d] px-4 font-semibold text-white"
          href="/sell"
        >
          Start a sale
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-xl space-y-5">
      <div className="rounded-2xl border border-[#dce6d5] bg-white p-5 text-center sm:p-8">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#edf2e8] text-2xl font-bold text-[#45633c]" aria-hidden="true">
          ✓
        </span>
        <h1 className="mb-0 mt-4 text-2xl font-semibold tracking-[-0.5px]">
          Sale complete
        </h1>
        <p className="mb-0 mt-1 text-sm text-[#737c70]">
          {sale.id} · {sale.lines.length}{" "}
          {sale.lines.length === 1 ? "item" : "items"}
        </p>

        <div className="mt-6 rounded-xl bg-[#edf2e8] p-5">
          <p className="m-0 text-sm font-semibold text-[#45633c]">Change</p>
          <p className="mb-0 mt-1 break-all text-4xl font-bold tracking-[-1px] text-[#45633c]">
            {formatCentavos(sale.changeCentavos)}
          </p>
        </div>

        <ul className="m-0 mt-5 list-none divide-y divide-[#e4e8df] p-0 text-left">
          {sale.lines.map((line) => (
            <li
              className="flex justify-between gap-3 py-3 text-sm"
              key={line.productId}
            >
              <span>
                {line.productName} × {line.quantity}
              </span>
              <span className="shrink-0 font-semibold">
                {formatCentavos(line.quantity * line.unitPriceCentavos)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#e4e8df] pt-4 text-left text-sm">
          <div>
            <dt className="text-[#737c70]">Total</dt>
            <dd className="mb-0 mt-1 font-semibold">
              {formatCentavos(sale.totalCentavos)}
            </dd>
          </div>
          <div>
            <dt className="text-[#737c70]">Cash received</dt>
            <dd className="mb-0 mt-1 font-semibold">
              {formatCentavos(sale.cashReceivedCentavos)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#58744d] px-4 font-semibold text-white hover:bg-[#45633c]"
          href="/sell"
        >
          New sale
        </Link>
        <Link
          className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#dfe5dc] px-4 font-semibold text-[#465642] hover:bg-white"
          href={`/history/${sale.id}`}
        >
          View sale
        </Link>
      </div>
    </section>
  );
}
