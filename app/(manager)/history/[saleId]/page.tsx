import type { Metadata } from "next";
import { SaleDetailScreen } from "@/features/store-manager/components/sale-detail-screen";

export const metadata: Metadata = { title: "Sale details" };

export const instant = false;

export default async function SaleDetailsPage({
  params,
}: {
  params: Promise<{ saleId: string }>;
}) {
  const { saleId } = await params;
  return <SaleDetailScreen saleId={saleId} />;
}
