import type { Metadata } from "next";
import { ProductFormScreen } from "@/features/store-manager/components/product-form-screen";

export const metadata: Metadata = { title: "Edit product" };

export const instant = false;

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return <ProductFormScreen productId={productId} />;
}
