"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2, ChevronDown, CirclePlus, Ellipsis, File, Hash, LifeBuoy, ListFilter, Mail, MessageSquare, Paperclip, Plus, Settings2, Star, Target, Waypoints,
} from "lucide-react";
import { DetailTabs, cn } from "@/components/ui";
import type { CustomerDetail } from "@/data/customers-detail-types";
import { MESH, dot, icon, tint } from "../tones";
import { FieldMenu } from "./FieldMenu";
import { MessagesPane, FilesPane } from "./Messages";

function ActionButton({ icon: Icon, label, onClick, pressed }: { icon: typeof Mail; label: string; onClick?: () => void; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      title={pressed != null ? (pressed ? "Remove from favorites" : "Add to favorites") : undefined}
      className="flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md border border-borderDark bg-appBg py-1 pr-2.5 pl-2 shadow-xs transition-colors hover:bg-panelBg"
    >
      <Icon
        className={cn(
          "size-4 shrink-0",
          pressed != null ? "transition-[color,fill,transform] duration-(--motion-base) ease-smooth" : "",
          pressed ? "scale-110 fill-amber-400 text-amber-400" : "text-textMuted",
        )}
      />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{label}</span>
    </button>
  );
}

function SelectField({ label, title, value, options, onChange }: { label: string; title?: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="flex min-h-9 flex-row items-center gap-2 rounded-md p-2 transition-colors hover:bg-panelBg">
      <div className="flex w-[120px] shrink-0 flex-row items-center gap-2" title={title}>
        <ListFilter className="size-4 shrink-0 text-textMuted" />
        <span className="truncate text-label leading-5 text-textMuted">{label}</span>
      </div>
      <div className="relative flex min-w-0 flex-1 items-center">
        {/* Native select, as in the reference (the option list is the browser's own). */}
        <select
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-5 w-full min-w-0 cursor-pointer appearance-none bg-transparent p-0 pr-6 text-label leading-5 text-textPrimary outline-none"
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-0 size-4 text-textMuted" />
      </div>
    </div>
  );
}

function Details({ c }: { c: CustomerDetail }) {
  const [industry, setIndustry] = useState(c.custom.industry);
  const [risk, setRisk] = useState(c.custom.risk);
  const p = c.pipeline;
  return (
    <div className="flex animate-fade-in flex-col">
      <div className="flex flex-col gap-0.75 border-b border-borderDark px-3 py-5">
        {c.fields.map(([ic, label, value]) => {
          const Icon = icon(ic);
          return (
            <div key={label} className="group flex min-h-9 flex-row items-center gap-2 rounded-md p-2 transition-colors hover:bg-panelBg">
              <div className="flex w-[120px] shrink-0 flex-row items-center gap-2">
                <Icon className="size-4 shrink-0 text-textMuted" />
                <span className="text-label leading-5 text-textMuted">{label}</span>
              </div>
              <span className="min-w-0 text-label leading-5 break-words text-textPrimary">{value}</span>
              <FieldMenu label={label} value={value}>
                <button
                  type="button"
                  aria-label={`${label} options`}
                  className="-my-0.75 ml-auto flex size-6.5 shrink-0 items-center justify-center rounded-md bg-kbdBg/60 opacity-0 transition-[opacity,background-color] group-hover:opacity-100 hover:bg-kbdBg focus-visible:opacity-100 data-[state=open]:opacity-100"
                >
                  <Ellipsis className="size-4 stroke-2 text-textSecondary" />
                </button>
              </FieldMenu>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 border-b border-borderDark px-5 py-5">
        <div className="flex flex-row items-center gap-2">
          <Target className="size-4 shrink-0 text-textMuted" />
          <span className="text-label leading-5 text-textMuted">Pipeline</span>
          <button
            type="button"
            className="ml-auto flex h-6 items-center gap-1 rounded-md px-1.5 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <Plus className="size-3.5" />
            Upsell lead
          </button>
        </div>
        {p.empty && <p className="text-caption text-textMuted">{p.empty}</p>}
        {p.won && (
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-label text-textSecondary">
            <span>Won from</span>
            <Link
              href={p.won.href}
              title={p.won.title ?? undefined}
              className="inline-flex h-5 max-w-full min-w-0 items-center gap-1.5 rounded-full border border-borderDark bg-appBg pr-2 pl-1 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <span className={cn("shrink-0 rounded-chip", MESH[p.won.mesh])} style={{ width: 14, height: 14 }} />
              <span className="truncate">{p.won.name}</span>
            </Link>
            <span className="text-caption text-textMuted">{p.won.meta}</span>
          </div>
        )}
        {p.open.map((o) => (
          <div key={o.href} className="flex min-w-0 items-center gap-2">
            <Link href={o.href} className="min-w-0 truncate text-label text-textPrimary underline-offset-2 hover:underline">
              {o.plan}
            </Link>
            <span className={cn("inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border px-2 text-caption whitespace-nowrap", tint(o.tone))}>
              <span className={cn("size-1.5 shrink-0 rounded-full", dot(o.tone))} />
              {o.stage}
            </span>
            <span className="ml-auto text-label text-textSecondary tabular-nums">{o.amount}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-0.75 border-b border-borderDark px-3 py-4" aria-label="Custom fields">
        <div className="flex items-center justify-between px-2 pb-1">
          <span className="text-caption text-textMuted">Custom fields</span>
          <Link href="/settings/custom-fields" className="flex items-center gap-1 rounded text-caption text-textMuted transition-colors hover:text-textSecondary">
            <Settings2 className="size-3.5" />
            Manage
          </Link>
        </div>
        <SelectField
          label="Industry"
          title="Main market the customer sells into"
          value={industry}
          options={["—", "SaaS", "Manufacturing", "Healthcare", "Finance", "Education"]}
          onChange={setIndustry}
        />
        <div className="flex min-h-9 flex-row items-center gap-2 rounded-md p-2 transition-colors hover:bg-panelBg">
          <div className="flex w-[120px] shrink-0 flex-row items-center gap-2" title="0–100, updated by Clara">
            <Hash className="size-4 shrink-0 text-textMuted" />
            <span className="truncate text-label leading-5 text-textMuted">Health score</span>
          </div>
          <button type="button" className="min-w-0 flex-1 truncate text-left text-label leading-5">
            {c.custom.health ? <span className="text-textPrimary">{c.custom.health}</span> : <span className="text-textMuted">Add health score</span>}
          </button>
        </div>
        <SelectField label="Renewal risk" value={risk} options={["—", "Low", "Medium", "High"]} onChange={setRisk} />
      </div>

      <div className="flex flex-col gap-4 px-5 py-6">
        <div className="flex flex-row items-center gap-2">
          <Building2 className="size-4 shrink-0 text-textMuted" />
          <span className="text-label leading-5 text-textMuted">About the company</span>
        </div>
        <div className="flex flex-col gap-4 text-label leading-5.5 text-textPrimary">
          {c.about.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CustomerAside({ c, onTickets }: { c: CustomerDetail; onTickets?: () => void }) {
  const open = Number.parseInt(c.tickets.head?.title ?? "", 10) || 0;
  const [tab, setTab] = useState<"details" | "messages" | "files">("details");
  const [fav, setFav] = useState(false);
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-borderDark lg:w-[var(--aside-w,391px)] lg:overflow-y-auto lg:border-r lg:border-b-0">
      <div className="flex flex-col gap-5 border-b border-borderDark p-5 pb-6">
        <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-lg text-title font-medium text-white/90", MESH[c.mesh])} />
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-title leading-6 font-medium text-textPrimary">{c.name}</h1>
            <span className="flex flex-wrap items-center gap-x-2 text-label leading-5 text-textMuted">
              {c.sub}
              {open > 0 && (
                <button type="button" onClick={onTickets} className="flex items-center gap-1 transition-colors hover:text-textPrimary">
                  <LifeBuoy className="size-3.5" />
                  {open} open {open === 1 ? "ticket" : "tickets"}
                </button>
              )}
            </span>
          </div>
          <div className="flex flex-row flex-wrap items-center gap-2">
            <ActionButton icon={MessageSquare} label="Message" onClick={() => setTab("messages")} />
            <ActionButton icon={Mail} label="Email" />
            <ActionButton icon={CirclePlus} label="Add Note" />
            <ActionButton icon={Waypoints} label="Network" />
            <ActionButton icon={Star} label="Favorite" pressed={fav} onClick={() => setFav((f) => !f)} />
          </div>
        </div>
      </div>
      <DetailTabs
        items={[
          { value: "details", label: "Details", icon: Paperclip },
          { value: "messages", label: "Messages", icon: MessageSquare },
          { value: "files", label: "Files", icon: File },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "details" && <Details c={c} />}
      {tab === "messages" && <MessagesPane c={c} />}
      {tab === "files" && <FilesPane c={c} onMessages={() => setTab("messages")} />}
    </aside>
  );
}
