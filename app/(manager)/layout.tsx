import type { Metadata } from "next";
import type { ReactNode } from "react";
import { connection } from "next/server";
import { AppShell } from "@/features/store-manager/components/app-shell";
import { createDemoData } from "@/features/store-manager/data/demo-data";
import { businessDateKey } from "@/features/store-manager/domain/business-time";

export const metadata: Metadata = {
  title: {
    default: "SariSari Manager",
    template: "%s | SariSari Manager",
  },
  description: "A demo store management app. Data resets on refresh.",
};

export const instant = false;

export default async function ManagerLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const now = new Date();

  return (
    <AppShell
      initialState={createDemoData(now)}
      businessDateKey={businessDateKey(now)}
    >
      {children}
    </AppShell>
  );
}
