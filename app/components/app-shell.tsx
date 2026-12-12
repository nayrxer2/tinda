"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { getCurrentCheckout } from "@/features/store-manager/domain/operations";
import type { ApplicationState } from "@/features/store-manager/domain/types";
import { StoreProvider, useStore } from "@/features/store-manager/state/provider";

type Destination = {
  label: string;
  href: string;
  icon: "dashboard" | "products" | "inventory" | "sell" | "history";
  emphasized?: boolean;
};

const destinations: Destination[] = [
  { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
  { label: "Products", href: "/products", icon: "products" },
  { label: "Inventory", href: "/inventory", icon: "inventory" },
  { label: "Sell", href: "/sell", icon: "sell", emphasized: true },
  { label: "History", href: "/history", icon: "history" },
];

function DestinationIcon({ name }: { name: Destination["icon"] }) {
  const common = {
    className: "h-5 w-5 shrink-0 md:h-[19px] md:w-[19px]",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.7,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "products":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <path d="m12 3.5 8.5 4.7v7.6L12 20.5l-8.5-4.7V8.2L12 3.5Z" />
          <path d="m3.8 8.3 8.2 4.6 8.2-4.6M12 12.9v7.3M7.8 5.8l8.4 4.7" />
        </svg>
      );
    case "inventory":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z" />
          <path d="m3.8 7.7 8.2 4.5 8.2-4.5M12 12.2V21M8 5.1l8.4 4.6" />
        </svg>
      );
    case "sell":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <path d="M3.5 4.5h2l2.2 11h10.8l2.2-8H6.2" />
          <circle cx="9.5" cy="19" r="1.2" />
          <circle cx="17" cy="19" r="1.2" />
        </svg>
      );
    case "history":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7v5l3.5 2" />
        </svg>
      );
  }
}

function Brand() {
  return (
    <Link
      className="inline-flex items-center gap-2 text-[21px] font-[650] tracking-[-1px] text-[var(--ink)] no-underline md:mx-2"
      href="/dashboard"
      aria-label="Tinda dashboard"
    >
      <span
        className="grid size-8 place-items-center rounded-[11px] border border-[#dce5d5] text-[var(--olive)]"
        aria-hidden="true"
      >
        <svg className="size-6" viewBox="0 0 32 32" fill="none">
          <path
            d="M7 14.5h18l-1.6 12H8.6L7 14.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 14.5v-3a4.5 4.5 0 0 1 9 0v3M12 20.5c2.4 2.2 5.6 2.2 8 0"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M21.5 7.5c2.8 0 4.7 1.4 5 4-2.8.1-4.7-1.3-5-4Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span>tinda</span>
    </Link>
  );
}

function Navigation() {
  const pathname = usePathname();
  const { state } = useStore();
  const cartCount = getCurrentCheckout(state)?.lines.length ?? 0;

  return (
    <nav aria-label="Main navigation">
      <ul className="m-0 grid list-none grid-cols-5 items-center gap-0.5 p-0 md:flex md:w-full md:flex-col md:gap-[5px]">
        {destinations.map((destination) => {
          const isActive =
            pathname === destination.href ||
            pathname.startsWith(`${destination.href}/`);
          const className = [
            "box-border flex min-h-[52px] w-full flex-col items-center justify-center gap-1 rounded-[10px] px-0.5 py-1 text-center text-[9px] leading-[1.1] text-[#7a8377] no-underline hover:bg-[#f4f6f0] md:min-h-[46px] md:flex-row md:justify-start md:gap-3 md:rounded-[9px] md:px-3 md:py-0 md:text-left md:text-[13px]",
            isActive ? "bg-[#edf2e8] font-bold text-[var(--olive)]" : "font-medium",
            destination.emphasized
              ? "border border-[#e0e8da] bg-[#edf2e8] font-[650] text-[#58744d]"
              : "",
            isActive && destination.emphasized
              ? "border-[var(--pale-sage)] bg-[#e4ecdd] font-bold text-[#4f7045]"
              : "",
            "max-[360px]:text-[8px]",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <li className="w-full min-w-0" key={destination.label}>
              <Link
                className={className}
                href={destination.href}
                aria-current={isActive ? "page" : undefined}
              >
                <DestinationIcon name={destination.icon} />
                <span>{destination.label}</span>
                {destination.href === "/sell" && cartCount > 0 && (
                  <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[#688e5a] px-1 text-[10px] font-semibold text-white md:ml-auto">
                    <span className="sr-only">
                      {cartCount} {cartCount === 1 ? "item" : "items"} in cart
                    </span>
                    <span aria-hidden="true">{cartCount}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function AppShellFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [showFirstRunNotice, setShowFirstRunNotice] = useState(true);
  const isPayment = pathname === "/sell/payment";
  const isProductForm =
    pathname === "/products/new" ||
    /^\/products\/[^/]+\/edit$/.test(pathname);
  const hideNavigation = isPayment || isProductForm;
  const showDashboardNotice = pathname === "/dashboard";
  const backHref = isPayment ? "/sell" : null;

  return (
    <div
      className={`min-h-svh bg-[var(--cream)] md:grid ${
        hideNavigation ? "md:grid-cols-1" : "md:grid-cols-[248px_minmax(0,1fr)]"
      }`}
    >
      {!hideNavigation && (
        <aside className="hidden md:sticky md:top-0 md:flex md:h-svh md:flex-col md:gap-[38px] md:border-r md:border-[var(--line)] md:bg-white md:px-[18px] md:py-[26px]">
          <Brand />
          <Navigation />
        </aside>
      )}

      <div
        className={`min-h-svh min-w-0 ${
          hideNavigation
            ? ""
            : "pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-0"
        }`}
      >
        <header className="flex min-h-[68px] items-center justify-between gap-4 border-b border-[var(--line)] bg-white px-5 py-[10px] md:min-h-[72px] md:justify-end md:px-8 md:py-3">
          {backHref ? (
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-[var(--olive)] hover:bg-[#f4f6f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--olive)] md:mr-auto"
              href={backHref}
            >
              <span aria-hidden="true">←</span>
              Back
            </Link>
          ) : (
            <div className="md:hidden">
              <Brand />
            </div>
          )}
          <span className="inline-flex min-h-8 items-center gap-[7px] whitespace-nowrap rounded-full border border-[#e3e9de] bg-[#f7f8f5] px-[11px] text-[11px] font-semibold text-[#596752]">
            <span
              className="size-[7px] shrink-0 rounded-full bg-[var(--olive)]"
              aria-hidden="true"
            />
            Demo data
          </span>
        </header>

        <main className="mx-auto w-full max-w-[1120px] px-5 py-5 max-[360px]:px-[14px] md:px-8 md:py-7">
          {showDashboardNotice && showFirstRunNotice && (
            <div
              className="mb-3 flex min-h-[50px] items-center gap-[11px] rounded-[11px] border border-[#dce6d5] bg-[#edf2e8] px-3 py-[9px] text-[#465642]"
              role="status"
            >
              <span
                className="grid size-[19px] shrink-0 place-items-center rounded-full border border-[#98ad8b] text-[12px] font-bold text-[#58744d]"
                aria-hidden="true"
              >
                i
              </span>
              <p className="m-0 flex-1 text-[12px] leading-[1.5]">
                Demo data. Resets on refresh. Nothing is saved.
              </p>
              <button
                type="button"
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-[#657260] hover:bg-[rgb(104_142_90_/_10%)]"
                aria-label="Dismiss demo data notice"
                onClick={() => setShowFirstRunNotice(false)}
              >
                <svg
                  className="size-[17px]"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="m5 5 10 10M15 5 5 15"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          )}

          {showDashboardNotice && (
            <div className="mb-4 flex min-h-[42px] items-center gap-[9px] rounded-[10px] border border-[var(--line)] bg-white px-3 py-2 text-[11px] leading-[1.5] text-[var(--muted)]">
              <span
                className="size-[7px] shrink-0 rounded-full bg-[var(--olive)]"
                aria-hidden="true"
              />
              Demo data. Resets on refresh. Nothing is saved.
            </div>
          )}

          {children}
        </main>
      </div>

      {!hideNavigation && (
        <div className="fixed inset-x-0 bottom-0 z-[5] border-t border-[var(--line)] bg-white/[0.96] px-[5px] pt-[5px] pb-[calc(5px+env(safe-area-inset-bottom))] backdrop-blur-[12px] md:hidden">
          <Navigation />
        </div>
      )}
    </div>
  );
}

export function AppShell({
  initialState,
  businessDateKey,
  children,
}: {
  initialState: ApplicationState;
  businessDateKey: string;
  children: ReactNode;
}) {
  return (
    <StoreProvider
      initialState={initialState}
      businessDateKey={businessDateKey}
    >
      <AppShellFrame>{children}</AppShellFrame>
    </StoreProvider>
  );
}
