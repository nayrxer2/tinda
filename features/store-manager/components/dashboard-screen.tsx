"use client";

import Link from "next/link";
import { formatBusinessDate } from "../domain/business-time";
import { getDashboardMetrics } from "../domain/dashboard";
import { formatCentavos } from "../domain/money";
import { useStore } from "../state/provider";

export function DashboardScreen() {
  const { state, businessDateKey } = useStore();
  const metrics = getDashboardMetrics(state, businessDateKey);
  const dateLabel = formatBusinessDate(
    `${businessDateKey}T12:00:00+08:00`,
  );

  const cards = [
    {
      label: "Today’s sales",
      value: formatCentavos(metrics.todaySalesCentavos),
      helper: metrics.completedSalesToday
        ? "Completed sales only"
        : "No sales yet today",
      href: "/history",
      tone: "text-[#45633c]",
    },
    {
      label: "Sales count",
      value: String(metrics.completedSalesToday),
      helper: "Completed today",
      href: "/history",
      tone: "text-[#263027]",
    },
    {
      label: "Active products",
      value: String(metrics.activeProducts),
      helper: "Available to sell",
      href: "/products",
      tone: "text-[#263027]",
    },
    {
      label: "Low stock",
      value: String(metrics.lowStockProducts),
      helper: metrics.lowStockProducts === 0 ? "All stocked" : "Needs attention",
      href: "/inventory?scope=low-stock",
      tone: metrics.lowStockProducts === 0 ? "text-[#45633c]" : "text-[#79500f]",
      stocked: metrics.lowStockProducts === 0,
    },
  ];

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[1.4px] text-[#688e5a]">
            Store overview
          </p>
          <h1 className="m-0 text-[clamp(28px,4vw,36px)] font-semibold tracking-[-1.2px]">
            Dashboard
          </h1>
          <p className="mb-0 mt-2 text-sm text-[#737c70]">
            Today · {dateLabel} · Asia/Manila
          </p>
        </div>
        <Link
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#58744d] px-5 font-semibold text-white shadow-[0_4px_12px_rgb(69_99_60_/_18%)] hover:bg-[#45633c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#688e5a]"
          href="/sell"
        >
          <span aria-hidden="true">＋</span>
          New sale
        </Link>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link
            className="group min-h-[150px] rounded-2xl border border-[#e4e8df] bg-white p-4 no-underline shadow-[0_2px_8px_rgb(38_48_39_/_3%)] transition hover:-translate-y-0.5 hover:border-[#c8d5b9] hover:shadow-[0_8px_24px_rgb(38_48_39_/_8%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#688e5a] sm:p-5"
            href={card.href}
            key={card.label}
            aria-label={`${card.label}: ${card.value}. ${card.helper}`}
          >
            <span className="flex items-start justify-between gap-2">
              <span className="text-sm font-semibold text-[#59615a]">
                {card.label}
              </span>
              {card.stocked && (
                <span
                  className="inline-flex size-7 items-center justify-center rounded-full bg-[#edf2e8] font-bold text-[#45633c]"
                  aria-label="All stocked"
                >
                  ✓
                </span>
              )}
            </span>
            <span className={`mt-4 block break-all text-3xl font-bold tracking-[-0.8px] ${card.tone}`}>
              {card.value}
            </span>
            <span className="mt-1 block text-xs text-[#737c70]">
              {card.helper}
            </span>
          </Link>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-[#dce6d5] bg-[#edf2e8] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="m-0 text-base font-semibold text-[#354332]">
            {metrics.completedSalesToday === 0
              ? "Ready for your first sale today?"
              : `${metrics.completedSalesToday} ${
                  metrics.completedSalesToday === 1 ? "sale" : "sales"
                } completed today`}
          </h2>
          <p className="mb-0 mt-1 text-sm text-[#59615a]">
            Reversed and cancelled checkouts are not included.
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-[#b8c9ae] bg-white px-4 font-semibold text-[#45633c] hover:bg-[#f7f8f5]"
          href="/sell"
        >
          {metrics.completedSalesToday === 0 ? "Start a sale" : "New sale"}
        </Link>
      </div>
    </section>
  );
}
