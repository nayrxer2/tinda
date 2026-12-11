import type { Metadata } from "next";
import { ProductDetailScreen } from "@/features/store-manager/components/product-detail-screen";

export const metadata: Metadata = { title: "Product details" };

export const instant = false;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return <ProductDetailScreen productId={productId} />;
}
