"use client";

import Link from "next/link";
import { businessDateKey, formatBusinessDate, formatBusinessTime } from "../domain/business-time";
import { formatCentavos } from "../domain/money";
import { useStore } from "../state/provider";
import { StatusBadge } from "./status-badge";

type HistoryEntry =
  | {
      type: "SALE";
      id: string;
      at: string;
      totalCentavos: number;
      status: "COMPLETED" | "REVERSED";
      summary: string;
    }
  | {
      type: "REVERSAL";
      id: string;
      saleId: string;
      at: string;
      returnedCentavos: number;
      summary: string;
    };

function groupByBusinessDate<T extends { at: string }>(
  entries: T[],
): Array<{ dateKey: string; entries: T[] }> {
  const groups = new Map<string, T[]>();
  for (const entry of entries) {
    const dateKey = businessDateKey(entry.at);
    groups.set(dateKey, [...(groups.get(dateKey) ?? []), entry]);
  }
  return Array.from(groups, ([dateKey, items]) => ({ dateKey, entries: items }));
}

export function HistoryScreen({
  initialSegment,
}: {
  initialSegment: "sales" | "cancelled";
}) {
  const { state } = useStore();
  const entries: HistoryEntry[] = [
    ...state.sales.map((sale) => ({
      type: "SALE" as const,
      id: sale.id,
      at: sale.createdAt,
      totalCentavos: sale.totalCentavos,
      status: sale.status,
      summary: sale.lines
        .map((line) => `${line.productName} ×${line.quantity}`)
        .join(", "),
    })),
    ...state.reversals.map((reversal) => {
      const sale = state.sales.find((item) => item.id === reversal.saleId);
      const returnedCentavos =
        sale?.lines.reduce((total, saleLine) => {
          const reversalLine = reversal.lines.find(
            (line) => line.productId === saleLine.productId,
          );
          return (
            total +
            (reversalLine?.quantity ?? 0) * saleLine.unitPriceCentavos
          );
        }, 0) ?? 0;
      return {
        type: "REVERSAL" as const,
        id: reversal.id,
        saleId: reversal.saleId,
        at: reversal.createdAt,
        returnedCentavos,
        summary: `Reversal of #${reversal.saleId}`,
      };
    }),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const groupedEntries = groupByBusinessDate(entries);
  const cancelledCheckouts = state.checkouts
    .filter((checkout) => checkout.status === "CANCELLED")
    .sort((a, b) =>
      (b.cancelledAt ?? b.createdAt).localeCompare(a.cancelledAt ?? a.createdAt),
    );

  return (
    <section className="space-y-5">
      <header>
        <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
          Store
        </p>
        <h1 className="m-0 text-[clamp(26px,4vw,34px)] font-semibold tracking-[-1px]">
          Sales history
        </h1>
        <p className="mb-0 mt-2 text-sm text-[#737c70]">
          Sales are read-only. Cancelled checkouts are listed separately.
        </p>
      </header>

      <div className="inline-flex rounded-xl border border-[#dfe5dc] bg-white p-1" role="group" aria-label="History view">
        <Link
          className={`inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold no-underline ${
            initialSegment === "sales"
              ? "bg-[#edf2e8] text-[#45633c]"
              : "text-[#59615a] hover:bg-[#f7f8f5]"
          }`}
          href="/history"
          aria-current={initialSegment === "sales" ? "page" : undefined}
        >
          Sales
        </Link>
        <Link
          className={`inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold no-underline ${
            initialSegment === "cancelled"
              ? "bg-[#edf2e8] text-[#45633c]"
              : "text-[#59615a] hover:bg-[#f7f8f5]"
          }`}
          href="/history?view=cancelled"
          aria-current={initialSegment === "cancelled" ? "page" : undefined}
        >
          Cancelled checkouts
        </Link>
      </div>

      {initialSegment === "sales" ? (
        entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cfd8c8] bg-white p-8 text-center">
            <h2 className="m-0 text-lg font-semibold">No sales yet</h2>
            <p className="mb-5 mt-2 text-sm text-[#737c70]">
              Completed sales will appear here.
            </p>
            <Link
              className="inline-flex min-h-11 items-center rounded-lg bg-[#58744d] px-4 font-semibold text-white"
              href="/sell"
            >
              New sale
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {groupedEntries.map((group) => (
              <section key={group.dateKey} aria-label={formatBusinessDate(`${group.dateKey}T12:00:00+08:00`)}>
                <h2 className="sticky top-0 z-[1] mb-2 rounded-lg bg-[var(--cream)]/95 px-2 py-2 text-xs font-bold uppercase tracking-[1px] text-[#59615a] backdrop-blur">
                  {formatBusinessDate(`${group.dateKey}T12:00:00+08:00`)}
                </h2>
                <ol className="m-0 list-none divide-y divide-[#e4e8df] rounded-2xl border border-[#e4e8df] bg-white p-0">
                  {group.entries.map((entry) => (
                    <li key={`${entry.type}-${entry.id}`}>
                      {entry.type === "SALE" ? (
                        <Link
                          className="flex min-h-[88px] items-center justify-between gap-4 p-4 no-underline hover:bg-[#f7f8f5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#688e5a]"
                          href={`/history/${entry.id}`}
                        >
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-[#263027]">
                                {entry.id}
                              </span>
                              <StatusBadge status={entry.status} />
                            </span>
                            <span className="mt-1 block truncate text-sm text-[#737c70]">
                              {entry.summary}
                            </span>
                            <span className="mt-1 block text-xs text-[#737c70]">
                              {formatBusinessTime(entry.at)}
                            </span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block font-semibold text-[#263027]">
                              {formatCentavos(entry.totalCentavos)}
                            </span>
                            <span className="mt-1 block text-xs text-[#737c70]">
                              Sale
                            </span>
                          </span>
                        </Link>
                      ) : (
                        <Link
                          className="flex min-h-[88px] items-center justify-between gap-4 border-l-4 border-[#c8d5b9] bg-[#f7f8f5] p-4 no-underline hover:bg-[#edf2e8]"
                          href={`/history/${entry.saleId}`}
                        >
                          <span className="min-w-0">
                            <span className="block font-semibold text-[#45633c]">
                              <span className="mr-2" aria-hidden="true">↶</span>
                              {entry.summary}
                            </span>
                            <span className="mt-1 block text-sm text-[#737c70]">
                              {formatBusinessTime(entry.at)}
                            </span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block font-semibold text-[#45633c]">
                              {formatCentavos(entry.returnedCentavos)}
                            </span>
                            <span className="mt-1 block text-xs text-[#737c70]">
                              Returned
                            </span>
                          </span>
                        </Link>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        )
      ) : cancelledCheckouts.length === 0 ? (
        <p className="m-0 rounded-xl border border-[#e4e8df] bg-white p-5 text-sm text-[#737c70]">
          No cancelled checkouts.
        </p>
      ) : (
        <ol className="m-0 list-none divide-y divide-[#e4e8df] rounded-2xl border border-[#e4e8df] bg-white p-0">
          {cancelledCheckouts.map((checkout) => (
            <li
              className="flex min-h-[76px] items-center justify-between gap-4 p-4"
              key={checkout.id}
            >
              <span>
                <span className="block font-semibold">{checkout.id}</span>
                <span className="mt-1 block text-sm text-[#737c70]">
                  {checkout.lines.length}{" "}
                  {checkout.lines.length === 1 ? "item" : "items"} · Cancelled{" "}
                  {formatBusinessTime(checkout.cancelledAt ?? checkout.createdAt)}
                </span>
              </span>
              <StatusBadge status="CANCELLED" />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
