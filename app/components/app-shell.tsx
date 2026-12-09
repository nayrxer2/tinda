"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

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
    <Link className="app-brand" href="/dashboard" aria-label="Tinda dashboard">
      <span className="app-brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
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

  return (
    <nav className="app-nav" aria-label="Main navigation">
      <ul className="app-nav-list">
        {destinations.map((destination) => {
          const isActive = pathname === destination.href;
          const className = [
            "app-nav-item",
            isActive ? "is-active" : "",
            destination.emphasized ? "is-emphasized" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <li className="app-nav-list-item" key={destination.label}>
              <Link
                className={className}
                href={destination.href}
                aria-current={isActive ? "page" : undefined}
              >
                <DestinationIcon name={destination.icon} />
                <span>{destination.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [showFirstRunNotice, setShowFirstRunNotice] = useState(true);

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Brand />
        <Navigation />
      </aside>

      <div className="app-main">
        <header className="app-header">
          <div className="mobile-app-brand">
            <Brand />
          </div>
          <span className="demo-chip">
            <span className="demo-chip-dot" aria-hidden="true" />
            Demo data
          </span>
        </header>

        <main className="dashboard-content">
          {showFirstRunNotice && (
            <div className="first-run-notice" role="status">
              <span className="notice-icon" aria-hidden="true">
                i
              </span>
              <p>Demo data. Resets on refresh. Nothing is saved.</p>
              <button
                type="button"
                className="notice-dismiss"
                aria-label="Dismiss demo data notice"
                onClick={() => setShowFirstRunNotice(false)}
              >
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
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

          <div className="dashboard-banner">
            <span className="dashboard-banner-dot" aria-hidden="true" />
            Demo data. Resets on refresh. Nothing is saved.
          </div>

          {children}
        </main>
      </div>

      <div className="mobile-app-nav">
        <Navigation />
      </div>
    </div>
  );
}
