import type { Metadata } from "next";
import { PaymentScreen } from "@/features/store-manager/components/payment-screen";

export const metadata: Metadata = { title: "Payment" };

export default function PaymentPage() {
  return <PaymentScreen />;
}
