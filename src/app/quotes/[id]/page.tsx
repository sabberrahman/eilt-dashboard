import { notFound } from "next/navigation";
import { QuoteDetail } from "@/components/quotes/QuoteDetail";
import { CreatedQuote } from "@/components/quotes/CreatedQuote";
import { QUOTES } from "@/data/quotes";
import { QUOTE_DETAILS } from "@/data/quotes-detail";
import "@/components/quotes/quotes.css";

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const q = QUOTE_DETAILS[id];
  // Previous / next follow the list's default order.
  const order = QUOTES.map((r) => r.href);
  // Quotes written in this tab live in the browser; anything else is a 404.
  if (!q) {
    if (!/^QT-\d+$/.test(id)) notFound();
    return <CreatedQuote id={id} next={order[0]} />;
  }
  const i = order.indexOf(`/quotes/${id}`);
  return (
    <>
      <QuoteDetail key={id} q={q} prev={i > 0 ? order[i - 1] : undefined} next={i >= 0 && i < order.length - 1 ? order[i + 1] : undefined} />
    </>
  );
}
