import type { Metadata } from "next";
import { InventoryScreen } from "@/features/store-manager/components/inventory-screen";

export const metadata: Metadata = { title: "Inventory" };

export const instant = false;

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string; product?: string }>;
}) {
  const query = await searchParams;

  return (
    <InventoryScreen
      lowStockOnly={query.scope === "low-stock"}
      selectedProductId={query.product}
    />
  );
}
