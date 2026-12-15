import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerRecord } from "@/components/customers/detail/CustomerRecord";
import { MadeCustomer } from "@/components/customers/detail/MadeCustomer";
import { CUSTOMER_DETAILS } from "@/data/customers-detail";

const IDS = Object.keys(CUSTOMER_DETAILS)
  .map(Number)
  .sort((a, b) => a - b);

export function generateStaticParams() {
  return IDS.map((id) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `${CUSTOMER_DETAILS[Number(id)]?.name ?? "Customer"} · Poneglyph` };
}

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = CUSTOMER_DETAILS[Number(id)];
  // Companies added in this tab are numbered from 1000 and live in the browser.
  if (!c) {
    if (!/^\d{4,}$/.test(id) || Number(id) < 1000) notFound();
    return <MadeCustomer id={Number(id)} prev={IDS[IDS.length - 1] ?? null} />;
  }
  const i = IDS.indexOf(c.id);
  return <CustomerRecord c={c} prev={IDS[i - 1] ?? null} next={IDS[i + 1] ?? null} />;
}
