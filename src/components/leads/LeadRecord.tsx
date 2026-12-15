"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X, ChevronUp, ChevronDown, Target, Workflow, Mail, FilePenLine, Plus, Sparkles, Star, Layers, Users, CircleDollarSign, Gauge, CalendarClock,
  Megaphone, CircleUser, Globe, MapPin, Clock, Trash2, Building2, ChartColumn, ArrowUpDown, SquareCheck, Video, NotebookPen, CircleCheck, CircleX,
  Footprints, Pencil, RotateCcw, CircleDot, CircleHelp, CalendarPlus, Hourglass, FilePlusCorner, Check, type LucideIcon,
} from "lucide-react";
import { QuickChat, People, Hairline } from "@/components/shell/TopBar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, toast } from "@/components/overlay";
import { NewQuoteDialog } from "@/components/quotes/NewQuoteDialog";
import { NewTaskDrawer } from "@/components/tasks/NewTaskDrawer";
import { ComposeDialog, type ComposeSeed } from "@/components/emails/ComposeDialog";
import { DetailTabs, PropertyRow, MetricCard, StagePill, CompanyLogo, cn, type TintTone } from "@/components/ui";
import { avatarBg } from "@/components/ui/avatar";
import { LEAD_EMAILS, STAGES, type Lead, type LeadStage } from "@/data/leads";
import { STAGE_DOT, STAGE_TONE, QuietChip, SmallChip, ProbabilityCell } from "./parts";
import { EmptyState } from "./Empty";
import { WonWizard, LostDialog } from "./LeadDialogs";
import { CUSTOMERS } from "@/data/customers";
import { OWNERS, moveStage, removeLeads, setCloseDate, setNextStep, setOwner, toggleFav, useLeadStore } from "./store";

type Right = "overview" | "quotes" | "activities" | "emails" | "tasks" | "meetings" | "notes";

function OutlineAction({ icon: Icon, children, onClick, iconClassName }: { icon: LucideIcon; children: React.ReactNode; onClick?: () => void; iconClassName?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md border border-borderDark bg-appBg py-1 pr-2.5 pl-2 shadow-xs transition-colors hover:bg-panelBg"
    >
      <Icon className={iconClassName ?? "size-4 shrink-0 text-textMuted"} />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{children}</span>
    </button>
  );
}

const LINK_CHIP =
  "inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg";

function CustomerChip({ c }: { c: NonNullable<Lead["customer"]> }) {
  const id = CUSTOMERS.find((x) => x.name === c.name)?.id;
  return (
    <Link href={id ? `/customers/${id}` : "/customers"} title={`Customer · ${c.name}`} className={LINK_CHIP}>
      <CompanyLogo mesh={c.mesh} size={14} />
      <span className="truncate">{c.name}</span>
    </Link>
  );
}

function ContractChip({ lead }: { lead: Lead }) {
  return (
    <Link href={`/contracts/${lead.contract}`} title={`${lead.plan} plan subscription · active`} className={LINK_CHIP}>
      <FilePenLine className="size-3.5 shrink-0 text-textMuted" />
      <span className="truncate">{lead.contract}</span>
    </Link>
  );
}

function SectionHeader({ title, action }: { title: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-row flex-wrap items-center gap-1">
      <h3 className="grow px-1 text-label leading-5 text-textPrimary">{title}</h3>
      {action}
    </div>
  );
}

function GhostAction({ icon: Icon, children, onClick }: { icon: LucideIcon; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{children}</span>
    </button>
  );
}

const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/* ── Header ────────────────────────────────────────────────────── */

function RecordHeader({ lead, prev, next }: { lead: Lead; prev?: Lead; next?: Lead }) {
  const router = useRouter();
  const nav = "flex size-7 items-center justify-center rounded-md border border-borderDark text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary disabled:pointer-events-none disabled:opacity-40";
  return (
    <header className="relative box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between border-b border-borderDark bg-appBg px-2">
      <div className="flex min-w-0 items-center">
        <div className="mr-2 hidden shrink-0 items-center gap-1 md:flex" aria-label="Record navigation">
          <button
            type="button"
            aria-label="Close lead"
            onClick={() => router.push("/leads")}
            className="mr-1 flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <X className="size-4" />
          </button>
          <button type="button" aria-label="Previous lead" disabled={!prev} onClick={() => prev && router.push(`/leads/${prev.id}`)} className={nav}>
            <ChevronUp className="size-4" />
          </button>
          <button type="button" aria-label="Next lead" disabled={!next} onClick={() => next && router.push(`/leads/${next.id}`)} className={nav}>
            <ChevronDown className="size-4" />
          </button>
        </div>
        <nav aria-label="Breadcrumb" className="flex min-w-0 animate-fade flex-row items-center gap-2 px-1.5">
          <Target className="hidden size-4 shrink-0 text-textMuted md:inline" />
          <Link href="/leads" className="hidden text-label leading-5 whitespace-nowrap text-textMuted transition-colors hover:text-textSecondary md:inline">
            Leads
          </Link>
          <span className="hidden text-label leading-5 text-textMuted md:inline">/</span>
          <span className="truncate text-label leading-5 font-medium whitespace-nowrap text-textPrimary">{lead.company}</span>
        </nav>
      </div>
      <div className="flex grow flex-row items-center justify-end gap-1.5 overflow-x-auto">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Run a workflow"
              title="Run a workflow"
              className="flex size-control shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
            >
              <Workflow className="size-4 text-textSecondary" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={6} className="w-72">
            <DropdownMenuLabel>Run on this lead</DropdownMenuLabel>
            {(
              [
                [Hourglass, "Chase quiet leads", "Lead goes quiet"],
                [FilePlusCorner, "Route new leads", "Record created"],
              ] as const
            ).map(([Icon, t, d]) => (
              <DropdownMenuItem
                key={t}
                style={{ height: 40 }}
                icon={
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                    <Icon className="size-3.5" />
                  </span>
                }
                onSelect={() => toast({ icon: <Workflow />, message: `Running “${t}” on ${lead.company}` })}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-label text-textPrimary">{t}</span>
                  <span className="truncate text-caption leading-5 text-textMuted">{d}</span>
                </span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<Plus />} onSelect={() => router.push("/workflows")}>
              New workflow
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <QuickChat />
        <Hairline />
        <People />
        <Hairline />
        <button type="button" aria-label="Help" className="hidden size-control shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg md:flex">
          <CircleHelp className="size-4 shrink-0 text-textMuted" />
        </button>
      </div>
    </header>
  );
}

/* ── Left: profile and properties ──────────────────────────────── */

function Profile({ lead, fav }: { lead: Lead; fav: boolean }) {
  const router = useRouter();
  const [compose, setCompose] = useState<ComposeSeed | null>(null);
  const [quote, setQuote] = useState(false);
  const [task, setTask] = useState(false);
  const closed = lead.stage === "Won" || lead.stage === "Lost";
  const main = lead.contacts?.[0];
  return (
    <div className="flex flex-col gap-5 border-b border-borderDark p-5 pb-6">
      <span className={cn("size-[48px] shrink-0 rounded-lg border border-borderDark", `mesh-g${lead.mesh}`)} />
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-title leading-6 font-medium text-textPrimary">{lead.company}</h1>
          <span className="flex flex-wrap items-center gap-2 text-label text-textMuted tabular-nums">
            {lead.id}
            <StagePill tone={STAGE_TONE[lead.stage]}>{lead.stage}</StagePill>
            {lead.upsell && <SmallChip>Upsell</SmallChip>}
            {lead.quiet != null && <QuietChip days={lead.quiet} />}
          </span>
        </div>
        <div className="flex flex-row flex-wrap items-center gap-2">
          <OutlineAction icon={Mail} onClick={() => setCompose({ to: main ? [{ name: main[1], email: main[3], avatar: main[0] }] : [] })}>
            Email
          </OutlineAction>
          {!closed && (
            <OutlineAction icon={FilePenLine} onClick={() => setQuote(true)}>
              Quote
            </OutlineAction>
          )}
          <OutlineAction icon={Plus} onClick={() => setTask(true)}>
            Task
          </OutlineAction>
          <OutlineAction icon={Sparkles} onClick={() => router.push("/")}>
            Summarise
          </OutlineAction>
          <button
            type="button"
            aria-pressed={fav}
            title={fav ? "Remove from favorites" : "Add to favorites"}
            onClick={() => toggleFav(lead.id)}
            className="flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md border border-borderDark bg-appBg py-1 pr-2.5 pl-2 shadow-xs transition-colors hover:bg-panelBg"
          >
            <Star
              className={cn(
                "size-4 shrink-0 transition-[color,fill,transform] duration-(--motion-base) ease-smooth",
                fav ? "scale-110 fill-amber-400 text-amber-400" : "text-textMuted",
              )}
            />
            <span className="whitespace-nowrap text-label leading-5 text-textSecondary">{fav ? "Favorited" : "Favorite"}</span>
          </button>
        </div>
      </div>
      {compose && (
        <ComposeDialog
          seed={compose}
          onClose={() => setCompose(null)}
          onDiscard={() => setCompose(null)}
          onSend={() => {
            setCompose(null);
            toast({ icon: <Mail />, message: "Email sent" });
          }}
        />
      )}
      <NewQuoteDialog open={quote} onClose={() => setQuote(false)} />
      <NewTaskDrawer open={task} onClose={() => setTask(false)} onAdd={() => setTask(false)} nextId="TK-1099" />
    </div>
  );
}

const OWNER_MENU_AVATAR: Record<string, number> = { "Jane Moore": 26, "Veronica Han": 17, "John Harry": 12, "Lily Sinh Katty": 19 };

function Properties({ lead }: { lead: Lead }) {
  const router = useRouter();
  const open = lead.stage !== "Won" && lead.stage !== "Lost";
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="flex animate-fade-in flex-col gap-0.75 px-3 py-5">
      {lead.customer && (
        <PropertyRow icon={Building2} label="Customer">
          <CustomerChip c={lead.customer} />
        </PropertyRow>
      )}
      {lead.contract && (
        <PropertyRow icon={FilePenLine} label="Contract">
          <ContractChip lead={lead} />
        </PropertyRow>
      )}
      <PropertyRow icon={CircleDollarSign} label="Value">
        <span className="tabular-nums">
          ${lead.value.toLocaleString("en-US")} <span className="text-textMuted">/ yr</span>
        </span>
      </PropertyRow>
      <PropertyRow icon={Layers} label="Plan">
        <span className="tabular-nums">
          {lead.plan} · {lead.seats} seats
        </span>
      </PropertyRow>
      <PropertyRow icon={Gauge} label="Probability">
        <ProbabilityCell value={lead.prob} />
      </PropertyRow>
      {open ? (
        <PropertyRow icon={CalendarClock} label="Expected close">
          <input
            type="date"
            aria-label="Expected close"
            value={lead.closeIso ?? ""}
            onChange={(e) => setCloseDate(lead.id, e.target.value)}
            className="-ml-1 h-7 rounded-md border border-transparent bg-transparent px-1 text-label text-textPrimary tabular-nums outline-none hover:border-borderDark focus:border-textMuted dark:[color-scheme:dark]"
          />
        </PropertyRow>
      ) : (
        <PropertyRow icon={CalendarClock} label="Closed">
          <span className="text-label text-textPrimary tabular-nums">{lead.closed}</span>
        </PropertyRow>
      )}
      <PropertyRow icon={Megaphone} label="Source">
        {lead.source}
      </PropertyRow>
      <PropertyRow icon={CircleUser} label="Owner">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" className="-ml-1 rounded-md px-1 py-0.5 transition-colors hover:bg-kbdBg">
              <span className="flex min-w-0 items-center gap-2">
                <span className="size-4 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(lead.owner)} />
                <span className="truncate text-label text-textPrimary">{lead.ownerName}</span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent sideOffset={6}>
            {OWNERS.map((o) => (
              <DropdownMenuItem
                key={o.name}
                icon={<span className="size-4 rounded-full" style={avatarBg(OWNER_MENU_AVATAR[o.name])} />}
                onSelect={() => setOwner([lead.id], o.name)}
              >
                <span className="flex items-center justify-between gap-2.5">
                  {o.name}
                  {o.name === lead.ownerName && <Check className="size-4" />}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </PropertyRow>
      {lead.website && (
        <PropertyRow icon={Globe} label="Website">
          {lead.website}
        </PropertyRow>
      )}
      {lead.location && (
        <PropertyRow icon={MapPin} label="Location">
          {lead.location}
        </PropertyRow>
      )}
      {lead.employees && (
        <PropertyRow icon={Users} label="Employees">
          <span className="tabular-nums">{lead.employees}</span>
        </PropertyRow>
      )}
      {lead.created && (
        <PropertyRow icon={Clock} label="Created">
          {lead.created}
        </PropertyRow>
      )}
      {lead.lostReason && (
        <PropertyRow icon={CircleX} label="Lost reason">
          {lead.lostReason}
        </PropertyRow>
      )}
      <div className="mt-4 flex px-2">
        <button
          type="button"
          onBlur={() => setConfirm(false)}
          onClick={() => {
            if (!confirm) return setConfirm(true);
            removeLeads([lead.id]);
            router.push("/leads");
          }}
          className={cn(
            "flex h-control items-center gap-1.5 rounded-md px-2 text-label transition-colors hover:bg-panelBg hover:text-red-500",
            confirm ? "text-red-500" : "text-textMuted",
          )}
        >
          <Trash2 className="size-3.5" />
          {confirm ? "Delete this lead?" : "Delete lead"}
        </button>
      </div>
    </div>
  );
}

function Contacts({ lead }: { lead: Lead }) {
  return (
    <ul className="flex animate-fade-in flex-col gap-2 p-4">
      {(lead.contacts ?? []).map(([n, name, title, email, main]) => (
        <li key={email} className="flex items-center gap-3 rounded-lg border border-borderDark bg-card p-3">
          <span className="size-8 shrink-0 rounded-full" style={avatarBg(n)} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex items-center gap-2">
              <span className="truncate text-label text-textPrimary">{name}</span>
              {main && <SmallChip>Main</SmallChip>}
            </span>
            <span className="truncate text-caption text-textMuted">{title}</span>
            <span className="truncate text-caption text-textMuted">{email}</span>
          </span>
          <button
            type="button"
            aria-label={`Email ${name}`}
            title={`Email ${name}`}
            className="flex size-control shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <Mail className="size-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ── Right: overview ───────────────────────────────────────────── */

function reopenStage(l: Lead): LeadStage {
  for (const [t] of l.history) {
    const m = /^(?:Moved to|Created in) (New|Qualified|Proposal|Negotiation)$/.exec(t);
    if (m) return m[1] as LeadStage;
  }
  return "New";
}

function StageTrack({ lead, stage, onStage }: { lead: Lead; stage: LeadStage; onStage: (s: LeadStage) => void }) {
  const lost = stage === "Lost";
  const won = stage === "Won";
  const steps: LeadStage[] = lost ? ["New", "Qualified", "Proposal", "Negotiation", "Lost"] : STAGES;
  const at = steps.indexOf(stage);
  const closed = won || lost;
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-borderDark bg-card p-4">
      <ol aria-label="Pipeline stage" className="flex w-full items-stretch gap-1">
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          const filled = lost ? last : i <= at;
          return (
            <li key={s} className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span
                className={cn(
                  "h-1 rounded-full transition-colors duration-(--motion-base)",
                  filled ? (lost ? "bg-red-500" : last && stage === "Won" ? "bg-green-500" : "bg-textPrimary") : "bg-kbdBg",
                )}
              />
              <button
                type="button"
                disabled={closed || last}
                onClick={() => onStage(s)}
                className={cn(
                  "truncate rounded-sm text-left text-caption transition-colors",
                  s === stage ? "text-textPrimary" : closed || last ? "text-textMuted" : "text-textMuted hover:text-textPrimary",
                )}
              >
                {s}
              </button>
            </li>
          );
        })}
      </ol>
      {!won && (
        <div className="flex flex-wrap items-center gap-2">
          {lost ? (
            <OutlineAction icon={RotateCcw} onClick={() => onStage(reopenStage(lead))}>
              Reopen
            </OutlineAction>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onStage("Won")}
                className="flex h-button shrink-0 items-center gap-1.5 rounded-md bg-brand px-2.5 text-label text-brandFg shadow-xs transition-opacity hover:opacity-90"
              >
                <CircleCheck className="size-4" />
                Mark won
              </button>
              <OutlineAction icon={CircleX} onClick={() => onStage("Lost")}>
                Mark lost
              </OutlineAction>
              <span className="ml-auto hidden text-caption text-textMuted sm:block">Click a stage to move the lead there</span>
            </>
          )}
        </div>
      )}
    </section>
  );
}

function Overview({ lead, onTab }: { lead: Lead; onTab: (t: Right) => void }) {
  const stage = lead.stage;
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(lead.nextStep ?? "");
  const [task, setTask] = useState(false);
  const setStage = (s: LeadStage) => (s === "Won" ? setWon(true) : s === "Lost" ? setLost(true) : moveStage([lead.id], s));
  return (
    <div className="flex animate-fade-in flex-col gap-5 p-4">
      <StageTrack lead={lead} stage={stage} onStage={setStage} />
      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {lead.cards.map(([label, value, caption, tone]) =>
          tone ? (
            <div key={label} className="flex min-w-0 flex-col gap-2 rounded-lg border border-borderDark bg-card p-3">
              <span className="truncate text-label leading-5 text-textMuted">{label}</span>
              <span className="text-metric leading-8 tabular-nums text-amber-600 dark:text-amber-400">{value}</span>
              <span className="truncate text-caption text-textMuted">{caption}</span>
            </div>
          ) : (
            <MetricCard key={label} label={label} value={value} caption={caption} />
          ),
        )}
      </div>
      {lead.nextStep && (
        <section className="flex flex-col gap-3 rounded-lg border border-borderDark bg-card p-4">
          <div className="flex items-center gap-2">
            <Footprints className="size-4 text-textMuted" />
            <span className="text-label font-medium text-textPrimary">Next step</span>
            <button
              type="button"
              aria-label="Edit next step"
              onClick={() => {
                setDraft(lead.nextStep ?? "");
                setEditing((e) => !e);
              }}
              className="ml-auto flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              {editing ? <Check className="size-3.5" /> : <Pencil className="size-3.5" />}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {editing ? (
              <input
                autoFocus
                aria-label="Next step"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && draft.trim()) {
                    setNextStep(lead.id, draft.trim());
                    setEditing(false);
                  }
                  if (e.key === "Escape") setEditing(false);
                }}
                onBlur={() => {
                  if (draft.trim()) setNextStep(lead.id, draft.trim());
                  setEditing(false);
                }}
                className="h-control min-w-0 flex-1 rounded-md border border-borderDark bg-appBg px-2 text-body text-textPrimary outline-none focus:border-textMuted"
              />
            ) : (
              <span className="text-body text-textPrimary">{lead.nextStep}</span>
            )}
            <span className={cn("text-caption tabular-nums", lead.nextLate ? "text-red-500" : "text-textMuted")}>{lead.nextDue}</span>
            <button
              type="button"
              onClick={() => setTask(true)}
              className="ml-auto flex h-control items-center gap-1.5 rounded-md border border-borderDark px-2 text-caption text-textSecondary transition-colors hover:bg-panelBg"
            >
              <SquareCheck className="size-3.5" />
              Make it a task
            </button>
          </div>
        </section>
      )}
      {lead.wonOn && (
        <section className="flex flex-wrap items-center gap-3 rounded-lg border border-green-200 bg-green-50/60 p-4 dark:border-green-500/30 dark:bg-green-500/5">
          <CircleCheck className="size-5 text-green-600 dark:text-green-400" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-label font-medium text-textPrimary">{lead.wonOn}</span>
            <span className="text-caption text-textMuted">{lead.wonNote}</span>
          </span>
          {lead.customer && <CustomerChip c={lead.customer} />}
          {lead.contract && <ContractChip lead={lead} />}
        </section>
      )}
      {lead.lostOn && (
        <section className="flex flex-col gap-3 rounded-lg border border-borderDark bg-card p-4">
          <span className="flex items-center gap-2 text-label font-medium text-textPrimary">
            <CircleX className="size-4 text-red-500" />
            {lead.lostOn}
          </span>
        </section>
      )}
      <section className="flex flex-col gap-3">
        <SectionHeader
          title="Stage history"
          action={
            <GhostAction icon={ArrowUpDown} onClick={() => onTab("activities")}>
              All activity
            </GhostAction>
          }
        />
        <ol className="flex flex-col rounded-lg border border-borderDark bg-card">
          {lead.history.map(([text, who, date], i) => (
            <li
              key={i}
              className="flex animate-fade-in items-center gap-3 border-b border-borderDark px-4 py-3 last:border-b-0"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <span className={cn("size-2 shrink-0 rounded-full", STAGE_DOT[(/(New|Qualified|Proposal|Negotiation|Won|Lost)$/.exec(text)?.[1] ?? "New") as LeadStage])} />
              <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{text}</span>
              <span className="hidden text-caption text-textMuted sm:inline">{who}</span>
              <span className="shrink-0 text-caption text-textMuted tabular-nums">{date}</span>
            </li>
          ))}
        </ol>
      </section>
      <WonWizard lead={lead} open={won} onOpenChange={setWon} />
      <LostDialog lead={lead} open={lost} onOpenChange={setLost} />
      <NewTaskDrawer open={task} onClose={() => setTask(false)} onAdd={() => setTask(false)} nextId="TK-1099" />
    </div>
  );
}

/* ── Right: other tabs ─────────────────────────────────────────── */

const ACT_ICON: Record<string, LucideIcon> = {
  mail: Mail,
  "circle-check": CircleCheck,
  "circle-dot": CircleDot,
  "circle-x": CircleX,
  "file-pen-line": FilePenLine,
};

function Activities({ lead }: { lead: Lead }) {
  const acts = lead.acts ?? [];
  return (
    <div className="flex animate-fade-in flex-col gap-3 p-4">
      <SectionHeader title={plural(acts.length, "event")} />
      <ol className="flex flex-col">
        {acts.map(([href, icon, who, text, time], i) => {
          const Icon = ACT_ICON[icon] ?? CircleDot;
          const inner = (
            <>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-borderDark bg-appBg">
                <Icon className="size-3.5 text-textMuted" />
              </span>
              <span className="min-w-0 flex-1 text-label text-textSecondary">
                <b className="font-medium text-textPrimary">{who}</b>
                {text}
              </span>
              <span className="shrink-0 text-caption text-textMuted tabular-nums">{time}</span>
            </>
          );
          return (
            <li key={i} className="animate-fade-in" style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}>
              {href ? (
                <Link href={href} className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-panelBg">
                  {inner}
                </Link>
              ) : (
                <div className="flex items-center gap-3 px-2 py-2">{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Quotes({ lead }: { lead: Lead }) {
  const quotes = lead.quotes ?? [];
  if (!quotes.length)
    return (
      <EmptyState
        art="quotes"
        title="No quotes yet"
        text={`Price up ${lead.plan} for ${lead.company} and send it. When they sign, you can convert the lead from the accepted quote.`}
        action="New quote"
        plus
      />
    );
  const tone = (t: string): TintTone =>
    t.includes("green") ? "green" : t.includes("blue") ? "blue" : t.includes("violet") ? "violet" : t.includes("amber") ? "amber" : t.includes("red") ? "red" : "neutral";
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <SectionHeader title={plural(quotes.length, "quote")} action={<GhostAction icon={Plus}>New quote</GhostAction>} />
      <ul aria-label="Quotes" className="flex flex-col gap-2.5">
        {quotes.map((q) => (
          <li key={q.href}>
            <Link href={q.href} className="crm-focus flex flex-col gap-3 rounded-lg border border-borderDark bg-card p-3.5 transition-colors hover:bg-panelBg">
              <div className="flex min-w-0 items-center gap-2">
                <FilePenLine className="size-4 shrink-0 text-textMuted" />
                <span className="truncate text-label leading-5 font-medium text-textPrimary">{q.title}</span>
                <span title={q.ptitle} className="ml-auto flex">
                  <StagePill tone={tone(q.tone)} className="transition-colors duration-300">
                    {q.status}
                  </StagePill>
                </span>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5">
                <span className="text-caption text-textMuted tabular-nums">{q.meta}</span>
                <span className="text-label leading-5 text-textPrimary tabular-nums">{q.amount}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Emails({ lead }: { lead: Lead }) {
  const emails = lead.emails ?? [];
  return (
    <div className="flex animate-fade-in flex-col gap-3 p-4">
      <SectionHeader title={plural(emails.length, "email")} action={<GhostAction icon={Mail}>New email</GhostAction>} />
      {emails.length ? (
        <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark bg-card">
          {emails.map((id) => {
            const [av, from, time, subject, preview] = LEAD_EMAILS[id];
            return (
            <li key={id} className="border-b border-borderDark last:border-b-0">
              <Link href={`/emails#${id}`} className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-panelBg">
                <span aria-hidden className="block shrink-0 rounded-full" style={{ ...avatarBg(av), width: 28, height: 28 }} />
                <span className="flex min-w-0 grow flex-col gap-0.5">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-label text-textSecondary">{from}</span>
                    <span className="ml-auto shrink-0 text-caption text-textMuted tabular-nums">{time}</span>
                  </span>
                  <span className="truncate text-label text-textPrimary">{subject}</span>
                  <span className="truncate text-caption text-textMuted">{preview}</span>
                </span>
              </Link>
            </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState art="emails" title="No emails yet" text="Emails with this lead's people show here as they sync." action="Write the first one" />
      )}
    </div>
  );
}

function Plain({ head, action, icon, empty }: { head: string; action: string; icon: LucideIcon; empty: React.ReactNode }) {
  return (
    <div className="flex animate-fade-in flex-col gap-3 p-4">
      <SectionHeader title={head} action={<GhostAction icon={icon}>{action}</GhostAction>} />
      {empty}
    </div>
  );
}

/* ── Page ──────────────────────────────────────────────────────── */

export function LeadRecord({ id }: { id: string }) {
  const { leads, favs } = useLeadStore();
  const i = leads.findIndex((l) => l.id === id);
  const lead = leads[i];
  const [left, setLeft] = useState<"details" | "contacts">("details");
  const [right, setRight] = useState<Right>("overview");
  if (!lead)
    return (
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col items-center justify-center gap-2 text-center">
        <span className="text-subtitle font-medium text-textPrimary">Lead not found</span>
        <Link href="/leads" className="text-label text-textMuted transition-colors hover:text-textPrimary">
          Back to Leads
        </Link>
      </div>
    );
  const prev = leads[i - 1];
  const next = leads[i + 1];

  return (
    <>
      <RecordHeader lead={lead} prev={prev} next={next} />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <aside className="flex w-full shrink-0 flex-col border-b border-borderDark lg:w-[var(--aside-w,391px)] lg:overflow-y-auto lg:border-r lg:border-b-0">
          <Profile lead={lead} fav={favs.has(lead.id)} />
          <DetailTabs
            value={left}
            onChange={setLeft}
            items={[
              { value: "details", label: "Details", icon: Layers },
              { value: "contacts", label: "Contacts", icon: Users },
            ]}
          />
          {left === "details" ? <Properties lead={lead} /> : <Contacts lead={lead} />}
        </aside>
        <div className="relative hidden w-0 shrink-0 lg:block">
          <div
            role="separator"
            aria-label="Resize profile panel"
            className="absolute inset-y-0 -left-1 z-20 w-2 cursor-ew-resize transition-colors outline-none hover:bg-textMuted/20 focus-visible:bg-textMuted/20"
          />
        </div>
        <section className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
          <DetailTabs
            scroll
            value={right}
            onChange={setRight}
            items={[
              { value: "overview", label: "Overview", icon: ChartColumn },
              { value: "quotes", label: "Quotes", icon: FilePenLine, count: lead.nQuotes },
              { value: "activities", label: "Activities", icon: ArrowUpDown },
              { value: "emails", label: "Emails", icon: Mail, count: lead.nEmails },
              { value: "tasks", label: "Tasks", icon: SquareCheck, count: 0 },
              { value: "meetings", label: "Meetings", icon: Video, count: 0 },
              { value: "notes", label: "Notes", icon: NotebookPen, count: 0 },
            ]}
          />
          {right === "overview" && <Overview key={lead.id} lead={lead} onTab={setRight} />}
          {right === "quotes" && <Quotes lead={lead} />}
          {right === "activities" && <Activities lead={lead} />}
          {right === "emails" && <Emails lead={lead} />}
          {right === "tasks" && (
            <Plain
              head="0 open tasks"
              action="New task"
              icon={Plus}
              empty={
                <div>
                  <EmptyState art="tasks" title="No tasks yet" text="Add a follow-up with an owner and a due date; it also shows on the Tasks page." action="New task" plus />
                </div>
              }
            />
          )}
          {right === "meetings" && (
            <Plain
              head="0 meetings"
              action="Schedule"
              icon={CalendarPlus}
              empty={<EmptyState art="meetings" title="No meetings yet" text="A discovery call or a demo is usually the next step for a new lead." action="Schedule a meeting" />}
            />
          )}
          {right === "notes" && (
            <Plain
              head="0 notes"
              action="New note"
              icon={Plus}
              empty={<EmptyState art="notes" title="No notes yet" text="Write down what you learn on calls: their goals, who decides, what worries them." action="New note" />}
            />
          )}
        </section>
      </div>
    </>
  );
}
