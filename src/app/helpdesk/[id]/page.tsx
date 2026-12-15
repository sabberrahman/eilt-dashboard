import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TicketRecord } from "@/components/helpdesk/TicketRecord";
import { CreatedTicket } from "@/components/helpdesk/CreatedTicket";
import { NEW_TICKET_ID } from "@/components/helpdesk/newTicket";
import { TICKETS } from "@/data/helpdesk";
import { TICKET_DETAILS } from "@/data/helpdesk-details";
import { newTicketCustomers } from "@/data/helpdesk-new";

export function generateStaticParams() {
  return [...TICKETS.map((t) => ({ id: t.id })), { id: NEW_TICKET_ID }];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const t = TICKETS.find((x) => x.id === id);
  return { title: t ? `${t.id} · ${t.subject} · Poneglyph` : id === NEW_TICKET_ID ? `${id} · Poneglyph` : "Ticket · Poneglyph" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // The ticket made in the New ticket wizard: built in the browser from what was entered.
  if (id === NEW_TICKET_ID) return <CreatedTicket customers={newTicketCustomers()} nextId={TICKETS[0]?.id} />;
  const i = TICKETS.findIndex((t) => t.id === id);
  if (i < 0) notFound();
  // Draft reuses the latest solved or closed ticket that asked the same thing.
  const basedOn = TICKETS.filter((t) => t.id !== id && t.subject === TICKETS[i].subject && (t.status === "Solved" || t.status === "Closed"))
    .map((t) => t.id)
    .sort()
    .pop();
  return <TicketRecord id={id} d={TICKET_DETAILS[id]} prevId={TICKETS[i - 1]?.id} nextId={TICKETS[i + 1]?.id} basedOn={basedOn} />;
}
