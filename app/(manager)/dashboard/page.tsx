import type { Metadata } from "next";
import { DashboardScreen } from "@/features/store-manager/components/dashboard-screen";

export const metadata: Metadata = {
  title: "Dashboard | Tinda",
  description: "Tinda store dashboard.",
};

export const instant = false;

export default function DashboardPage() {
  return (
    <DashboardScreen />
  );
}
