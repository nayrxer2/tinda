import type { Metadata } from "next";
import { AppShell } from "../components/app-shell";

export const metadata: Metadata = {
  title: "Dashboard | Tinda",
  description: "Tinda store dashboard.",
};

export default function DashboardPage() {
  return (
    <AppShell>
      <h1 className="mt-[26px] mb-0 text-[clamp(24px,3vw,30px)] font-semibold tracking-[-1px]">
        Dashboard
      </h1>
    </AppShell>
  );
}
