import type { Metadata } from "next";
import { ProductFormScreen } from "@/features/store-manager/components/product-form-screen";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() {
  return <ProductFormScreen />;
}
