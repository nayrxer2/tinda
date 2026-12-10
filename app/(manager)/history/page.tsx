import type { Metadata } from "next";
import { HistoryScreen } from "@/features/store-manager/components/history-screen";

export const metadata: Metadata = { title: "Sales history" };

export const instant = false;

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const query = await searchParams;

  return (
    <HistoryScreen
      initialSegment={query.view === "cancelled" ? "cancelled" : "sales"}
    />
  );
}
