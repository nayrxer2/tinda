import type { Metadata } from "next";
import { AppShell } from "../components/app-shell";

export const metadata: Metadata = {
  title: "Dashboard | Tinda",
  description: "Tinda store dashboard.",
};

export default function DashboardPage() {
  return (
    <AppShell>
      <h1 className="app-page-title">Dashboard</h1>
    </AppShell>
  );
}
