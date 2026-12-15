"use client";

// Full page of one person: profile and fields on the left, Overview / Timeline / Tickets on the right.
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpDown, ChartColumn, LifeBuoy, Waypoints } from "lucide-react";
import { DetailTabs } from "@/components/ui/tabs";
import { PEOPLE } from "@/data/network";
import { PERSON_DETAILS } from "@/data/network-details";
import { FieldList, InvoiceList, LinkedRecords, PersonActions, PersonHead, PersonTickets, ScoreCard, SectionHead, TimelineGroups, WhoKnowsList } from "./PersonParts";
import { PERSON_WORKFLOWS } from "@/data/helpdesk-menus";
import { RecordHeader } from "./RecordHeader";
import { PersonMenu } from "./PersonMenu";

type Tab = "overview" | "timeline" | "tickets";

export function PersonRecord({ id }: { id: string }) {
  const params = useSearchParams();
  const i = PEOPLE.findIndex((p) => p.id === id);
  const p = PEOPLE[i];
  const d = PERSON_DETAILS[id];
  const [tab, setTab] = useState<Tab>(params.get("tab") === "timeline" ? "timeline" : params.get("tab") === "tickets" ? "tickets" : "overview");
  const tlCount = d.timeline.reduce((a, g) => a + g.items.length, 0);
  const tkCount = d.tickets?.items.length ?? 0;
  const prev = PEOPLE[i - 1];
  const next = PEOPLE[i + 1];
  return (
    <>
      <RecordHeader
        noun="person"
        listHref="/network"
        listLabel="Network"
        icon={Waypoints}
        title={p.name}
        prevHref={prev && `/network/${prev.id}`}
        nextHref={next && `/network/${next.id}`}
        workflows={PERSON_WORKFLOWS}
      />
      <div className="relative flex min-h-0 w-full flex-1 flex-col">
        <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          <aside className="flex w-full shrink-0 flex-col border-b border-borderDark lg:w-[var(--aside-w,391px)] lg:overflow-y-auto lg:border-r lg:border-b-0">
            <div className="relative flex flex-col gap-5 border-b border-borderDark p-5 pb-6">
              <div className="absolute top-4 right-4">
                <PersonMenu />
              </div>
              <PersonHead p={p} size={48} />
              <PersonActions />
            </div>
            <div className="flex flex-col gap-2 px-3 py-5">
              <FieldList fields={d.fields} />
            </div>
            <div className="mt-auto flex px-5 pb-5">
              <Link href={`/network?map=${p.mapId}`} className="flex h-control items-center gap-1.5 rounded-md px-2 text-label text-textSecondary transition-colors hover:bg-panelBg">
                <Waypoints className="size-3.5 text-textMuted" />
                Show on the Network map
              </Link>
            </div>
          </aside>
          <div className="relative hidden w-0 shrink-0 lg:block">
            <div
              role="separator"
              aria-label="Resize profile panel"
              title="Drag to resize · double-click to reset"
              className="absolute inset-y-0 -left-1 z-20 w-2 cursor-ew-resize transition-colors outline-none hover:bg-textMuted/20 focus-visible:bg-textMuted/20"
            />
          </div>
          <section className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
            <DetailTabs<Tab>
              value={tab}
              onChange={setTab}
              items={[
                { value: "overview", label: "Overview", icon: ChartColumn },
                { value: "timeline", label: "Timeline", icon: ArrowUpDown, count: tlCount },
                { value: "tickets", label: "Tickets", icon: LifeBuoy, count: tkCount },
              ]}
            />
            {tab === "overview" && (
              <div key="overview" className="flex animate-fade-in flex-col gap-6 p-5 lg:p-6">
                <div className="grid gap-6 xl:grid-cols-2">
                  <ScoreCard strength={p.strength} score={d.score} />
                  {d.who.length > 0 && <WhoKnowsList who={d.who} />}
                </div>
                {d.linked.length > 0 && <LinkedRecords rows={d.linked} />}
                <InvoiceList invoices={d.invoices} note={d.invNote} all={d.invAll} />
                <section className="flex flex-col gap-3">
                  <SectionHead title="Recent" action="Full timeline" onAction={() => setTab("timeline")} />
                  <TimelineGroups groups={d.timeline} limit={5} />
                </section>
              </div>
            )}
            {tab === "timeline" && (
              <div key="timeline" className="flex animate-fade-in flex-col p-5 lg:p-6">
                <TimelineGroups groups={d.timeline} />
              </div>
            )}
            {tab === "tickets" && <PersonTickets key="tickets" tickets={d.tickets} firstName={p.name.split(" ")[0]} />}
          </section>
        </div>
      </div>
    </>
  );
}
