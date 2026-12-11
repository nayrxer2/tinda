import type { Metadata } from "next";
import { MovementHistoryScreen } from "@/features/store-manager/components/movement-history-screen";

export const metadata: Metadata = { title: "Stock movements" };

export const instant = false;

export default async function InventoryProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return <MovementHistoryScreen productId={productId} />;
}
