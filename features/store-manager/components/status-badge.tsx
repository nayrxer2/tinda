import { getProductStockStatus } from "../domain/operations";
import type { Product, SaleStatus } from "../domain/types";

type BadgeStatus =
  | ReturnType<typeof getProductStockStatus>
  | SaleStatus
  | "IN_PROGRESS"
  | "CANCELLED";

const badgeContent: Record<
  BadgeStatus,
  { label: string; icon: string; className: string }
> = {
  ACTIVE: {
    label: "Active",
    icon: "✓",
    className: "bg-[#edf2e8] text-[#45633c]",
  },
  INACTIVE: {
    label: "Inactive",
    icon: "○",
    className: "bg-[#f0f1ee] text-[#59615a]",
  },
  OUT_OF_STOCK: {
    label: "Out of stock",
    icon: "!",
    className: "bg-[#fbeaea] text-[#873b3b]",
  },
  LOW_STOCK: {
    label: "Low stock",
    icon: "!",
    className: "bg-[#fff2dc] text-[#79500f]",
  },
  IN_STOCK: {
    label: "In stock",
    icon: "✓",
    className: "bg-[#edf2e8] text-[#45633c]",
  },
  COMPLETED: {
    label: "Completed",
    icon: "✓",
    className: "bg-[#edf2e8] text-[#45633c]",
  },
  REVERSED: {
    label: "Reversed",
    icon: "↶",
    className: "bg-[#fff2dc] text-[#79500f]",
  },
  IN_PROGRESS: {
    label: "In progress",
    icon: "…",
    className: "bg-[#edf0f4] text-[#465268]",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: "×",
    className: "bg-[#f0f1ee] text-[#59615a]",
  },
};

export function ProductStatusBadge({ product }: { product: Product }) {
  return <StatusBadge status={getProductStockStatus(product)} />;
}

export function StatusBadge({ status }: { status: BadgeStatus }) {
  const content = badgeContent[status];

  return (
    <span
      className={`inline-flex min-h-6 items-center gap-1 rounded-full px-2 text-[11px] font-semibold ${content.className}`}
    >
      <span aria-hidden="true">{content.label}{content.icon}</span>
    </span>
  );
}
