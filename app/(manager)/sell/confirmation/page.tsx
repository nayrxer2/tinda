import type { Metadata } from "next";
import { SaleConfirmationScreen } from "@/features/store-manager/components/sale-confirmation-screen";

export const metadata: Metadata = { title: "Sale complete" };

export default function SaleConfirmationPage() {
  return <SaleConfirmationScreen />;
}
