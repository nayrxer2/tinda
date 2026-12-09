import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "../components/app-shell";

const sections = new Map([
  ["products", { title: "Products", description: "Tinda products." }],
  ["inventory", { title: "Inventory", description: "Tinda inventory." }],
  ["sell", { title: "Checkout", description: "Tinda checkout." }],
  ["history", { title: "Sales History", description: "Tinda sales history." }],
]);

export function generateStaticParams() {
  return Array.from(sections.keys(), (section) => ({ section }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[section]">): Promise<Metadata> {
  const { section } = await params;
  const page = sections.get(section);

  return {
    title: page ? `${page.title} | Tinda` : "Page not found | Tinda",
    description: page?.description ?? "Tinda store management.",
  };
}

export default async function SectionPage({
  params,
}: PageProps<"/[section]">) {
  const { section } = await params;
  const page = sections.get(section);

  if (!page) {
    notFound();
  }

  return (
    <AppShell>
      <h1 className="app-page-title">{page.title}</h1>
    </AppShell>
  );
}
