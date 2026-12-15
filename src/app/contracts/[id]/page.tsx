import { notFound } from "next/navigation";
import { ContractDetail } from "@/components/contracts/ContractDetail";
import { CreatedContract } from "@/components/contracts/CreatedContract";
import { CONTRACTS } from "@/data/contracts";
import { CONTRACT_DETAILS } from "@/data/contracts-detail";
import "@/components/quotes/quotes.css";

export default async function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = CONTRACT_DETAILS[id];
  // Previous / next follow the list's default order.
  const order = CONTRACTS.map((r) => `/contracts/${r.id}`);
  // Contracts made in this tab live in the browser; anything else is a 404.
  if (!c) {
    if (!/^CT-\d+$/.test(id)) notFound();
    return <CreatedContract id={id} next={order[0]} />;
  }
  const i = order.indexOf(`/contracts/${id}`);
  return <ContractDetail key={id} c={c} prev={i > 0 ? order[i - 1] : undefined} next={i >= 0 && i < order.length - 1 ? order[i + 1] : undefined} />;
}
