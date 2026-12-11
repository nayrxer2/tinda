import type { Metadata } from "next";
import { CheckoutScreen } from "@/features/store-manager/components/checkout-screen";

export const metadata: Metadata = { title: "Sell" };

export const instant = false;

export default async function SellPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string; review?: string }>;
}) {
  const query = await searchParams;

  return (
    <CheckoutScreen
      priceUpdated={query.updated === "1"}
      reviewRequired={query.review === "1"}
    />
  );
}
