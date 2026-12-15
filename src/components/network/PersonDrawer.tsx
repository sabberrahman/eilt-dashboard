"use client";

// Body of the person drawer opened from a Network row: the record in one column.
// The Drawer body supplies the scroll box; pass bodyClassName="gap-6 p-5".
import { PERSON_DETAILS } from "@/data/network-details";
import type { NetPerson } from "@/data/network-types";
import { FieldList, InvoiceList, LinkedRecords, PersonActions, PersonHead, ScoreCard, SectionHead, TimelineGroups, WhoKnowsList } from "./PersonParts";

export function PersonDrawerBody({ p, onSeeAll }: { p: NetPerson; onSeeAll?: () => void }) {
  const d = PERSON_DETAILS[p.id];
  return (
    <>
      <PersonHead p={p} size={40} />
      <PersonActions />
      {d && (
        <>
          <ScoreCard strength={p.strength} score={d.score} />
          {d.who.length > 0 && <WhoKnowsList who={d.who} />}
          {d.linked.length > 0 && <LinkedRecords rows={d.linked} />}
          <InvoiceList invoices={d.invoices} note={d.invNote} all={d.invAll} />
          <section className="flex flex-col gap-2">
            <SectionHead title="Details" />
            <FieldList fields={d.fields} />
          </section>
          {d.timeline.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionHead title="Timeline" action="See all" onAction={onSeeAll} />
              <TimelineGroups groups={d.timeline} limit={6} />
            </section>
          )}
        </>
      )}
    </>
  );
}
