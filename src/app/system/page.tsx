"use client";

import { useState } from "react";
import {
  Blocks, Building2, CalendarClock, CalendarRange, ChartColumn, CircleArrowDown, CircleDollarSign, CircleDot, CircleUser, ClipboardCopy,
  Columns3, Copy, Ellipsis, FileText, Gauge, LayoutDashboard, LayoutGrid, Layers, List, Mail, Megaphone, Moon, Pencil, Plus, Receipt,
  RefreshCw, ScrollText, Settings2, SquareKanban, Sparkles, Star, Table2, Tag, Target, Trash2, UserRound, Users, Workflow, Maximize2,
  MessageSquare, AtSign, BellRing, CircleCheck, ArrowLeft as ArrowLeftIcon,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { AgentMark } from "@/components/marks/AgentMark";
import {
  AppTile, AsideSection, Avatar, AvatarStack, Button, CalculateButton, Card, CellMoney, CellNameRole, CellText, Checkbox, Chip, ChoiceChip,
  CompanyCell, CompanyLogo, Count, CountBadge, DashCell, DashGrid, DataTable, DetailTabs, EmptyNote, EntityChip, EntityPill, Eyebrow, Field,
  FilterTabs, GroupHeading, HandFont, HDivider, IconButton, IconTabs, InitialsAvatar, Input, InputSuffix, Kbd, KbdGroup, LabelChip, Legend, LineLegend,
  ListCard, ListItem, MetricCard, MicroPill, NativeCheckbox, OutlinePill, PageBody, Panel, PanelLink, PersonCell, PillTabs, PlanBadge,
  PreviewCard, PriorityPill, Probability, ProgressBar, PropertyList, PropertyRow, RadioCard, RemovableTag, ScrollBody, SearchField,
  SectionHead, Segmented, SelectionAction, SelectionDivider, SelectTrigger, SettingsPanel, SettingsRow, SettingsSection, StackedBar,
  StagePill, StatStrip, StatTile, StatusPill, Swatch, Switch, TagChip, TagDot, TagPill, TaskCheckbox, Textarea, Toolbar, ToolbarGroup,
  UnderlineTabs, UnreadDot, VDivider, type Column, type RowHeight, type SoftTone, type TagTone, type TintTone,
} from "@/components/ui";
import { COLOR_TOKENS, LEADS, SERIES_TOKENS, STICKY_TOKENS, type SampleLead } from "./data";

/* ── Page scaffolding (local to /system) ───────────────────────── */

const SECTIONS = [
  ["tokens", "Tokens"],
  ["type", "Type"],
  ["motion", "Motion"],
  ["buttons", "Buttons"],
  ["badges", "Pills & chips"],
  ["people", "People & records"],
  ["tabs", "Tabs"],
  ["forms", "Forms"],
  ["surfaces", "Surfaces"],
  ["settings", "Settings"],
  ["detail", "Record"],
  ["table", "Table"],
] as const;
type SectionId = (typeof SECTIONS)[number][0];

function Section({ id, title, description, children }: { id: SectionId; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="text-body font-medium text-textPrimary">{title}</h2>
        {description && <p className="text-label text-textMuted">{description}</p>}
      </div>
      <div className="divide-y divide-borderDark rounded-panel border border-borderDark bg-card shadow-xs">{children}</div>
    </section>
  );
}

function Specimen({ name, note, children, col, className }: { name: string; note?: string; children: React.ReactNode; col?: boolean; className?: string }) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 first:rounded-t-panel last:rounded-b-panel">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <code className="font-mono text-caption text-textPrimary">{name}</code>
        {note && <span className="text-caption text-textMuted">{note}</span>}
      </div>
      <div className={col ? `flex flex-col gap-3 ${className ?? ""}` : `flex flex-wrap items-center gap-3 ${className ?? ""}`}>{children}</div>
    </div>
  );
}

function Tiny({ children }: { children: React.ReactNode }) {
  return <span className="font-mono text-tiny text-textMuted">{children}</span>;
}

/* ── Specimen data ─────────────────────────────────────────────── */

const SOFT: [SoftTone, string][] = [["emerald", "Strong"], ["sky", "Good"], ["amber", "Weak"], ["violet", "Upcoming"], ["red", "Overdue"], ["neutral", "Cold"]];
const TINT: [TintTone, string][] = [["neutral", "New"], ["blue", "Qualified"], ["violet", "Proposal"], ["amber", "Negotiation"], ["green", "Won"], ["orange", "On hold"], ["red", "Declined"]];
const TAGS: [TagTone, string][] = [["green", "B2B"], ["blue", "B2C"], ["red", "Education"], ["orange", "Enterprise"], ["pink", "Pre-seed"]];

const TYPE: [string, string, string][] = [
  ["text-micro", "10px", "Micro · chips, keys"],
  ["text-tiny", "11px", "Tiny · field labels"],
  ["text-caption", "12px", "Caption · meta, pills"],
  ["text-label", "13px", "Label · the UI default"],
  ["text-body", "14px", "Body · messages, settings"],
  ["text-subtitle", "15px", "Subtitle"],
  ["text-title", "16px", "Title · record names"],
  ["text-heading-sm", "18px", "Heading sm · strip numbers"],
  ["text-heading", "20px", "Heading · tile numbers"],
  ["text-metric", "24px", "Metric · $3,215,520"],
  ["text-display-sm", "26px", "Display sm · settings title"],
  ["text-display", "30px", "Display"],
];

const SPACING: [string, string, string][] = [
  ["h-hairline", "0.5px", "hairline"],
  ["h-control", "28px", "control"],
  ["h-button", "30px", "button"],
  ["h-control-lg", "32px", "control-lg"],
  ["h-toolbar", "44px", "toolbar"],
  ["h-tabbar", "48px", "tabbar"],
];

const RADII: [string, string][] = [
  ["rounded-xs", "2px"], ["rounded-sm", "4px"], ["rounded-chip", "4px"], ["rounded-md", "6px"], ["rounded-lg", "8px"],
  ["rounded-popover", "10px"], ["rounded-xl", "12px"], ["rounded-panel", "12px"], ["rounded-2xl", "16px"], ["rounded-full", "∞"],
];

const SHADOWS = ["shadow-xs", "shadow-sm", "shadow-md", "shadow-lg", "shadow-xl", "shadow-2xl", "chatbox-idle"];

const MOTION: [string, string, string][] = [
  ["--motion-fast", "0.15s", "duration-(--motion-fast)"],
  ["--motion-base", "0.2s", "duration-(--motion-base)"],
  ["--motion-enter", "0.24s", "duration-(--motion-enter)"],
  ["--motion-enter-slow", "0.28s", "duration-(--motion-enter-slow)"],
  ["--motion-panel", "0.3s", "duration-(--motion-panel)"],
];

const EASES: [string, string][] = [
  ["ease-smooth", "cubic-bezier(0.16, 1, 0.3, 1)"],
  ["ease-out", "cubic-bezier(0, 0, 0.2, 1)"],
  ["ease-in", "cubic-bezier(0.4, 0, 1, 1)"],
  ["ease-in-out", "cubic-bezier(0.4, 0, 0.2, 1)"],
];

const ANIMS = ["animate-fade", "animate-fade-in", "animate-user-msg", "animate-ai-msg", "animate-spin-once"];

const money = (s: string) => Number(s.replace(/[^0-9.]/g, ""));

const LEAD_COLUMNS: Column<SampleLead>[] = [
  { key: "company", label: "Company", icon: Building2, width: 260, sticky: true, sortValue: (r) => r.company, hideable: false, render: (r) => <CompanyCell mesh={r.mesh} name={r.company} after={r.upsell ? <LabelChip>Upsell</LabelChip> : undefined} /> },
  {
    key: "stage",
    label: "Stage",
    icon: CircleDot,
    width: 150,
    sortValue: (r) => r.stage,
    calc: { label: "Unique", value: (rows) => new Set(rows.map((r) => r.stage)).size },
    render: (r) => (
      <span className="flex min-w-0 items-center gap-1.5">
        <StagePill tone={r.tone}>{r.stage}</StagePill>
      </span>
    ),
  },
  { key: "value", label: "Value", icon: CircleDollarSign, width: 140, sortValue: (r) => money(r.value), calc: { label: "Total", value: (rows) => `$${rows.reduce((a, r) => a + money(r.value), 0).toLocaleString("en-US")}` }, render: (r) => <CellMoney value={r.value} unit="yr" /> },
  { key: "probability", label: "Probability", icon: Gauge, width: 140, sortValue: (r) => r.probability, calc: { label: "Average", value: (rows) => `${Math.round(rows.reduce((a, r) => a + r.probability, 0) / Math.max(1, rows.length))}%` }, render: (r) => <Probability value={r.probability} /> },
  { key: "close", label: "Expected close", icon: CalendarClock, width: 150, sortValue: (r) => Date.parse(r.close), render: (r) => <CellText numeric>{r.close}</CellText> },
  { key: "contact", label: "Contact", icon: CircleUser, width: 260, sortValue: (r) => r.contact, render: (r) => <CellNameRole name={r.contact} role={r.role} /> },
  { key: "next", label: "Next step", icon: Target, width: 240, render: (r) => <CellText truncate>{r.nextStep}</CellText> },
  { key: "source", label: "Source", icon: Megaphone, width: 140, sortValue: (r) => r.source, calc: { label: "Unique", value: (rows) => new Set(rows.map((r) => r.source)).size }, render: (r) => <CellText>{r.source}</CellText> },
  { key: "owner", label: "Owner", icon: UserRound, width: 190, sortValue: (r) => r.owner, render: (r) => <PersonCell n={r.ownerAvatar} name={r.owner} /> },
  { key: "activity", label: "Last activity", icon: RefreshCw, width: 150, render: (r) => <CellText tone="secondary" numeric>{r.activity}</CellText> },
];

/* ── Page ──────────────────────────────────────────────────────── */

export default function SystemPage() {
  const [section, setSection] = useState<SectionId>("tokens");
  const [dark, setDark] = useState<"light" | "dark">("light");
  const [replay, setReplay] = useState(0);
  const [task, setTask] = useState(false);
  const [radio, setRadio] = useState("auto");
  const [font, setFont] = useState("inter");
  const [choice, setChoice] = useState("tomorrow");
  const [swatch, setSwatch] = useState(1);
  const [rowHeight, setRowHeight] = useState<RowHeight>("default");
  const [barDone, setBarDone] = useState(false);
  const [barConfirm, setBarConfirm] = useState(false);
  const [panel, setPanel] = useState(0);
  const [panelDir, setPanelDir] = useState<"forward" | "back">("forward");

  const jump = (id: SectionId) => {
    setSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <TopBar icon={<Blocks className="size-4 shrink-0 text-textMuted" />} trail={["Workspace"]} title="Design system" />
      <PageBody>
        <Toolbar
          start={<FilterTabs label="Sections" items={SECTIONS.map(([value, label]) => ({ value, label }))} value={section} onChange={jump} />}
          end={
            <ToolbarGroup>
              <Segmented
                variant="text"
                label="Theme preview"
                items={[{ value: "light", label: "light" }, { value: "dark", label: "dark" }]}
                value={dark}
                onChange={setDark}
              />
            </ToolbarGroup>
          }
        />
        <ScrollBody className={dark === "dark" ? "dark bg-appBg text-textPrimary" : undefined}>
          <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-10 px-4 pt-8 pb-24 md:px-8 md:pt-12">
            <header className="flex flex-col gap-2">
              <h1 className="text-display-sm leading-8 font-medium tracking-[-0.01em] text-textPrimary">Design system</h1>
              <p className="max-w-[640px] text-body text-textSecondary">
                Every shared building block in <code className="font-mono text-label">components/ui</code>, drawn with the same tokens the pages use. Each specimen is
                labelled with the component that renders it.
              </p>
            </header>

            {/* ── Tokens ── */}
            <Section id="tokens" title="Tokens" description="Colours, spacing, radii and shadows. Light value first, dark value second.">
              <Specimen name="colour" note="bg-{token}">
                <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                  {COLOR_TOKENS.map((t) => (
                    <div key={t.name} className="flex min-w-0 flex-col gap-1.5">
                      <span className={`h-10 rounded-md border border-borderDark ${t.cls}`} />
                      <span className="truncate text-caption text-textPrimary">{t.name}</span>
                      <Tiny>
                        {t.light} · {t.dark}
                      </Tiny>
                    </div>
                  ))}
                </div>
              </Specimen>
              <Specimen name="chart series and age ramp" note="var(--series-n), var(--age-n)">
                <div className="grid w-full grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
                  {SERIES_TOKENS.map((t) => (
                    <div key={t.name} className="flex min-w-0 flex-col gap-1.5">
                      <span className="h-6 rounded-md" style={{ background: t.v }} />
                      <span className="truncate text-caption text-textPrimary">{t.name}</span>
                      <Tiny>
                        {t.light} · {t.dark}
                      </Tiny>
                    </div>
                  ))}
                </div>
              </Specimen>
              <Specimen name="sticky notes" note="var(--sticky-*)">
                {STICKY_TOKENS.map((s) => (
                  <span key={s} className="flex flex-col items-center gap-1">
                    <span className="size-8 rounded-md border border-borderDark" style={{ background: `var(--sticky-${s})` }} />
                    <Tiny>{s}</Tiny>
                  </span>
                ))}
              </Specimen>
              <Specimen name="spacing" note="heights of controls and bars" col>
                {SPACING.map(([cls, px, name]) => (
                  <div key={name} className="flex items-center gap-4">
                    <span className="w-28 shrink-0 text-caption text-textPrimary">{name}</span>
                    <Tiny>{px}</Tiny>
                    <span className={`${cls} w-40 rounded-sm bg-highlight/30 ring-1 ring-highlight/50`} />
                    <Tiny>{cls}</Tiny>
                  </div>
                ))}
              </Specimen>
              <Specimen name="radius">
                {RADII.map(([cls, px]) => (
                  <span key={cls} className="flex flex-col items-center gap-1.5">
                    <span className={`size-12 border border-borderDark bg-panelBg ${cls}`} />
                    <Tiny>{cls.replace("rounded-", "")}</Tiny>
                    <Tiny>{px}</Tiny>
                  </span>
                ))}
              </Specimen>
              <Specimen name="shadow">
                {SHADOWS.map((s) => (
                  <span key={s} className="flex flex-col items-center gap-2 p-2">
                    <span className={`size-16 rounded-lg border border-borderDark bg-card ${s}`} />
                    <Tiny>{s}</Tiny>
                  </span>
                ))}
              </Specimen>
            </Section>

            {/* ── Type ── */}
            <Section id="type" title="Type" description="Inter Variable with three weights: 300, 400 and 440 (medium, semibold and bold all map to 440). Hedvig Letters Serif for greetings.">
              <Specimen name="scale" col>
                {TYPE.map(([cls, px, note]) => (
                  <div key={cls} className="flex items-baseline gap-4">
                    <span className="w-44 shrink-0">
                      <Tiny>
                        {cls} · {px}
                      </Tiny>
                    </span>
                    <span className={`${cls} truncate text-textPrimary`}>{note}</span>
                  </div>
                ))}
              </Specimen>
              <Specimen name="serif display" note="font-serif text-display">
                <span className="font-serif text-display leading-[1.2] text-textPrimary">Good afternoon, Jane</span>
                <span className="font-serif text-display-sm leading-[1.2] text-textPrimary">Good afternoon, Jane</span>
              </Specimen>
              <Specimen name="font-hand" note="Caveat via --font-hand-family (whiteboard hand text); wrap in HandFont until the root layout sets it">
                <HandFont>
                  <span className="font-hand text-heading-sm leading-none text-textPrimary">Ship the renewal deck by Friday</span>
                </HandFont>
              </Specimen>
              <Specimen name="weights and colours">
                <span className="text-label font-light text-textPrimary">Light 300</span>
                <span className="text-label font-normal text-textPrimary">Normal 400</span>
                <span className="text-label font-medium text-textPrimary">Medium 440</span>
                <VDivider />
                <span className="text-label text-textPrimary">textPrimary</span>
                <span className="text-label text-textSubtle">textSubtle</span>
                <span className="text-label text-textSecondary">textSecondary</span>
                <span className="text-label text-textMuted">textMuted</span>
              </Specimen>
            </Section>

            {/* ── Motion ── */}
            <Section id="motion" title="Motion" description="Durations as CSS variables, easing as utilities. Press replay to run the entrance animations again.">
              <Specimen name="durations">
                {MOTION.map(([v, s, cls]) => (
                  <span key={v} className="flex flex-col gap-1">
                    <span className="text-caption text-textPrimary">{v}</span>
                    <Tiny>
                      {s} · {cls}
                    </Tiny>
                  </span>
                ))}
              </Specimen>
              <Specimen name="easing" col>
                {EASES.map(([cls, curve]) => (
                  <div key={cls} className="group flex items-center gap-4">
                    <span className="w-28 shrink-0 text-caption text-textPrimary">{cls}</span>
                    <span className="relative h-2 w-64 rounded-full bg-panelBg">
                      <span key={replay} className={`absolute top-0 left-0 size-2 rounded-full bg-textPrimary animate-[ds-slide_1.2s_both] ${cls}`} />
                    </span>
                    <Tiny>{curve}</Tiny>
                  </div>
                ))}
              </Specimen>
              <Specimen name="mv-forward · mv-back" note="drawer sub-views sliding in from the right or left (16px, --motion-base)">
                <Button
                  variant="outline"
                  icon={ArrowLeftIcon}
                  onClick={() => {
                    setPanelDir("back");
                    setPanel((n) => n - 1);
                  }}
                >
                  Back
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setPanelDir("forward");
                    setPanel((n) => n + 1);
                  }}
                >
                  Forward
                </Button>
                <span className="relative h-control w-48 overflow-hidden rounded-md border border-borderDark bg-card">
                  <span key={panel} className={`absolute inset-0 flex items-center px-2.5 text-caption text-textSecondary ${panelDir === "forward" ? "mv-forward" : "mv-back"}`}>
                    View {panel}
                  </span>
                </span>
              </Specimen>
              <Specimen name="ai-develop · ai-shine" note="keyframes: a generated card develops in (1.1s) with a light sweep">
                <span key={`ai-${replay}`} className="relative overflow-hidden rounded-lg border border-borderDark bg-card px-3 py-2 text-label text-textSecondary animate-[ai-develop_1100ms_var(--ease-smooth)_both]">
                  Summary drafted by Rune
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-transparent animate-[ai-shine_1100ms_ease-out_both]" />
                </span>
              </Specimen>
              <Specimen name="entrances" note="animate-*">
                <Button variant="outline" icon={RefreshCw} onClick={() => setReplay((n) => n + 1)}>
                  Replay
                </Button>
                {ANIMS.map((a) => (
                  <span key={`${a}-${replay}`} className={`flex h-control items-center rounded-md border border-borderDark bg-card px-2.5 text-caption text-textSecondary ${a}`}>
                    {a}
                  </span>
                ))}
              </Specimen>
            </Section>

            {/* ── Buttons ── */}
            <Section id="buttons" title="Buttons" description="Button picks its classes from variant and size; IconButton is the square form.">
              <Specimen name="Button variant=ghost" note="toolbar actions, 28px">
                <Button icon={Settings2}>Edit View</Button>
                <Button icon={CircleArrowDown}>Export</Button>
                <Button icon={Plus} hideLabelOnMobile>
                  Add Dashboard
                </Button>
                <Button icon={RefreshCw} compact>
                  Start from scratch
                </Button>
                <Button icon={Settings2} data-state="open">
                  Open state
                </Button>
              </Specimen>
              <Specimen name="Button variant=ghost size=button" note="composer actions, 30px">
                <Button size="button" icon={Sparkles}>
                  Skills
                </Button>
              </Specimen>
              <Specimen name="Button variant=outline" note="record actions, 30px with shadow-xs">
                <Button variant="outline" icon={Mail}>
                  Email
                </Button>
                <Button variant="outline" icon={Sparkles}>
                  Summarise
                </Button>
                <Button variant="outline" icon={Star}>
                  Favorite
                </Button>
              </Specimen>
              <Specimen name="Button variant=outline size=control" note="bordered toolbar action, 28px">
                <Button variant="outline" size="control" icon={Pencil} hideLabelOnMobile>
                  Edit Cards
                </Button>
              </Specimen>
              <Specimen name="Button variant=primary" note="control (28px) with icon, button (30px) submit, lg (32px) settings">
                <Button variant="primary" icon={Plus}>
                  Add Card
                </Button>
                <Button variant="primary" icon={Plus}>
                  New lead
                </Button>
                <Button variant="primary" size="button">
                  Add task
                </Button>
                <Button variant="primary" size="lg">
                  Save changes
                </Button>
                <Button variant="primary" icon={Plus} disabled>
                  Disabled
                </Button>
              </Specimen>
              <Specimen name="Button variant=secondary" note="settings, 32px">
                <Button variant="secondary">See plans</Button>
                <Button variant="secondary">Add</Button>
              </Specimen>
              <Specimen name="Button variant=link · variant=subtle" note="panel link with arrow, small caption action">
                <Button variant="link" href="/transactions">
                  Transactions
                </Button>
                <Button variant="link">View all</Button>
                <Button variant="subtle" icon={Plus}>
                  Upsell lead
                </Button>
              </Specimen>
              <Specimen name="IconButton" note="ghost: control 28, button 30, control-lg 32, 7 (28), 5 (20) · outline: control, control-lg">
                <IconButton icon={Ellipsis} label="More options" />
                <IconButton icon={Plus} label="Add" size="button" />
                <IconButton icon={AtSign} label="Mention" size="button" />
                <IconButton icon={Copy} label="Copy" size="control-lg" />
                <IconButton icon={MessageSquare} label="Reply" size="7" />
                <IconButton icon={Settings2} label="Options" size="5" iconClassName="size-3.5" />
                <VDivider />
                <IconButton icon={Mail} label="Draft a reminder" variant="outline" />
                <IconButton label="B2B colour" variant="outline" size="control-lg">
                  <span className="size-3 rounded-full bg-green-500" />
                </IconButton>
              </Specimen>
            </Section>

            {/* ── Pills & chips ── */}
            <Section id="badges" title="Pills & chips" description="Every tint in use on the reference pages. Pills are 20px and round; chips are 17px with a 4px radius.">
              <Specimen name="StatusPill tone=…" note="soft tint, transparent border (Network, Invoices)">
                {SOFT.map(([t, l]) => (
                  <StatusPill key={t} tone={t}>
                    {l}
                  </StatusPill>
                ))}
              </Specimen>
              <Specimen name="StagePill tone=…" note="tint with border (lead stages, quotes, tickets)">
                {TINT.map(([t, l]) => (
                  <StagePill key={t} tone={t}>
                    {l}
                  </StagePill>
                ))}
              </Specimen>
              <Specimen name="StagePill dense" note="gap-1 (pipeline settings)">
                {TINT.slice(0, 5).map(([t, l]) => (
                  <StagePill key={t} tone={t} dense>
                    {l}
                  </StagePill>
                ))}
              </Specimen>
              <Specimen name="MicroPill · OutlinePill · TagPill" note="10px text, no dot · grey role pill · app card tag">
                <MicroPill tone="green">Paid</MicroPill>
                <MicroPill tone="blue">Open</MicroPill>
                <MicroPill tone="red">$24,480 overdue</MicroPill>
                <MicroPill tone="plain">Scale</MicroPill>
                <VDivider />
                <OutlinePill>Champion</OutlinePill>
                <OutlinePill>Decision maker</OutlinePill>
                <VDivider />
                <TagPill>Essential</TagPill>
                <TagPill>Workspace</TagPill>
              </Specimen>
              <Specimen name="PriorityPill · RemovableTag" note="task priority · removable tokens (sm 24px, md 28px)">
                <PriorityPill priority="high" />
                <PriorityPill priority="medium" />
                <PriorityPill priority="low" />
                <VDivider />
                <RemovableTag>Payment</RemovableTag>
                <RemovableTag size="md">Price</RemovableTag>
              </Specimen>
              <Specimen name="Chip tone=…" note="17px status chip, with dot or icon">
                <Chip tone="green">Succeeded</Chip>
                <Chip tone="neutral">Pending</Chip>
                <Chip tone="green" dot>
                  Active
                </Chip>
                <Chip tone="amber" dot>
                  Expiring
                </Chip>
                <Chip tone="blue" dot>
                  Awaiting signature
                </Chip>
                <Chip tone="neutral" dot>
                  Draft
                </Chip>
                <Chip tone="blue">Normal</Chip>
                <Chip tone="red">Very Bad</Chip>
                <Chip tone="amber" icon={Moon}>
                  Quiet 9d
                </Chip>
              </Specimen>
              <Specimen name="TagChip tone=… · TagDot" note="customer tags, sm 17px and md 20px">
                {TAGS.map(([t, l]) => (
                  <TagChip key={t} tone={t}>
                    {l}
                  </TagChip>
                ))}
                <VDivider />
                {TAGS.map(([t, l]) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <TagDot tone={t} />
                    <TagChip tone={t} size="md">
                      {l}
                    </TagChip>
                  </span>
                ))}
              </Specimen>
              <Specimen name="LabelChip · PlanBadge · CountBadge · Count · UnreadDot">
                <LabelChip>Upsell</LabelChip>
                <PlanBadge />
                <CountBadge>39</CountBadge>
                <CountBadge>6</CountBadge>
                <Count>17</Count>
                <UnreadDot />
              </Specimen>
              <Specimen name="Kbd variant=filled · outline · inline · KbdGroup">
                <KbdGroup keys={["⌘", "K"]} />
                <Kbd variant="outline">/</Kbd>
                <Kbd variant="inline">Tab</Kbd>
              </Specimen>
            </Section>

            {/* ── People & records ── */}
            <Section id="people" title="People & records" description="Gradient avatars (avatarBg), mesh company logos, letter tiles for third-party apps, and links to records.">
              <Specimen name="Avatar n size" note="14, 16, 18, 20, 24, 32 px · square">
                {[14, 16, 18, 20, 24, 32].map((s, i) => (
                  <Avatar key={s} n={[3, 8, 12, 17, 21, 9][i]} size={s} />
                ))}
                <Avatar n={1} size={16} square />
                <InitialsAvatar initials="JM" />
              </Specimen>
              <Specimen name="CompanyLogo mesh=1…6 · AppTile" note="mesh-g1…g6 · first-letter tiles sm, md, lg">
                {([1, 2, 3, 4, 5, 6] as const).map((m) => (
                  <CompanyLogo key={m} mesh={m} size={24} />
                ))}
                <CompanyLogo mesh={6} size={48} rounded="rounded-lg border border-borderDark" />
                <VDivider />
                <AppTile name="Stripe" color="#635bff" size="sm" />
                <AppTile name="Slack" color="#4a154b" />
                <AppTile name="Locally inc." color="#e7b5b3" size="lg" />
              </Specimen>
              <Specimen name="AvatarStack variant=header · lg · table">
                <AvatarStack variant="header" people={[{ n: 3 }, { n: 8 }, { n: 12 }, { n: 17 }, { n: 21 }]} />
                <AvatarStack variant="lg" people={[{ n: 3 }, { n: 8 }, { n: 12 }]} />
                <AvatarStack people={[{ n: 3, name: "Jane Moore" }, { n: 8, name: "Veronica Han" }, { n: 17, name: "Lily Sinh Katty" }]} />
              </Specimen>
              <Specimen name="PersonCell · CompanyCell">
                <PersonCell n={17} name="Lily Sinh Katty" />
                <CompanyCell mesh={6} name="NexGen Solutions" after={<LabelChip>Upsell</LabelChip>} />
              </Specimen>
              <Specimen name="EntityChip · EntityPill" note="24px record links: company, person, document · 20px round link">
                <EntityChip href="/customers/18" mesh={5}>
                  Luminary Systems
                </EntityChip>
                <EntityChip href="/settings/people" avatar={17}>
                  Lily Sinh Katty
                </EntityChip>
                <EntityChip href="/invoices" icon={Receipt}>
                  INV-00064
                </EntityChip>
                <EntityChip href="/leads" icon={Target}>
                  LD-1003
                </EntityChip>
                <EntityPill href="/leads/LD-1067">Atomium Software</EntityPill>
              </Specimen>
            </Section>

            {/* ── Tabs ── */}
            <Section id="tabs" title="Tabs" description="All tab bars work controlled or on their own.">
              <Specimen name="FilterTabs" note="bordered when active, muted counts (Inbox, Leads)">
                <FilterTabs
                  label="Inbox filter"
                  items={[
                    { value: "all", label: "All" },
                    { value: "unread", label: "Unread", count: 39 },
                    { value: "messages", label: "Messages", count: 17 },
                    { value: "money", label: "Money", count: 5 },
                    { value: "leads", label: "Leads", count: 4 },
                  ]}
                />
              </Specimen>
              <Specimen name="FilterTabs with title · countClassName" note="hover titles and a red Overdue count (Invoices)">
                <FilterTabs
                  label="Invoices"
                  items={[
                    { value: "all", label: "All", count: 236, title: "Every invoice" },
                    { value: "drafts", label: "Drafts", count: 0, title: "Written, not sent yet" },
                    { value: "sent", label: "Sent", count: 16, title: "Waiting for payment, not due yet" },
                    { value: "overdue", label: "Overdue", count: 17, title: "Past the due date", countClassName: "text-red-600 dark:text-red-400" },
                    { value: "paid", label: "Paid", count: 167, title: "Paid in full" },
                  ]}
                />
              </Specimen>
              <Specimen name="FilterTabs with icon" note="saved views (Customers)">
                <FilterTabs
                  label="Views"
                  items={[
                    { value: "table", label: "Table View", icon: Table2 },
                    { value: "list", label: "List View", icon: List },
                    { value: "kanban", label: "Kanban", icon: SquareKanban },
                  ]}
                />
              </Specimen>
              <Specimen name="IconTabs" note="filled when active; menu adds the ▾ (Dashboards) · node icons (Agents)" col>
                <IconTabs
                  label="Dashboards"
                  className="grow-0"
                  items={[
                    { value: "overview", label: "Overview", icon: LayoutDashboard, menu: true },
                    { value: "revenue", label: "Revenue", icon: LayoutDashboard, menu: true },
                    { value: "renewals", label: "Renewals", icon: LayoutDashboard, menu: true },
                  ]}
                />
                <IconTabs
                  label="Agents"
                  className="grow-0"
                  items={(["Rune", "Aether", "Syntax", "Theo", "Clara"] as const).map((a) => ({ value: a, label: a, icon: <AgentMark agent={a} /> }))}
                />
              </Specimen>
              <Specimen name="DetailTabs" note="48px bar, underline grows in (record pages)">
                <div className="w-full overflow-hidden rounded-md border border-borderDark">
                  <DetailTabs
                    label="Contract"
                    items={[
                      { value: "overview", label: "Overview", icon: ChartColumn },
                      { value: "activities", label: "Activities", icon: Workflow },
                      { value: "invoices", label: "Invoices", icon: Receipt, count: 4 },
                      { value: "tickets", label: "Tickets", icon: ScrollText, count: 0 },
                    ]}
                  />
                </div>
              </Specimen>
              <Specimen name="UnderlineTabs" note="body-size, hairline underline (drawers)">
                <UnderlineTabs
                  label="Drawer"
                  items={[
                    { value: "overview", label: "Overview", icon: FileText },
                    { value: "flow", label: "Workflow", icon: Workflow },
                  ]}
                />
              </Specimen>
              <Specimen name="PillTabs size=lg · sm" note="Apps categories · drawer card types" col>
                <PillTabs label="Categories" items={["All", "Collaboration", "Development", "CRM", "Finance"].map((v) => ({ value: v, label: v }))} />
                <PillTabs label="Card types" size="sm" items={["All", "Metrics", "Charts", "Lists"].map((v) => ({ value: v, label: v }))} />
              </Specimen>
              <Specimen name="Segmented variant=range · icon · tab · square · text · soft">
                <Segmented
                  label="Time range"
                  defaultValue="12"
                  items={[
                    { value: "3", label: "3M", ariaLabel: "Last 3 months" },
                    { value: "6", label: "6M", ariaLabel: "Last 6 months" },
                    { value: "12", label: "12M", ariaLabel: "Last 12 months" },
                  ]}
                />
                <Segmented
                  variant="icon"
                  label="Layout"
                  items={[
                    { value: "table", icon: Table2, ariaLabel: "Table view" },
                    { value: "kanban", icon: SquareKanban, ariaLabel: "Kanban view" },
                    { value: "forecast", icon: CalendarRange, ariaLabel: "Forecast view" },
                  ]}
                />
                <Segmented
                  variant="tab"
                  label="Layout"
                  items={[
                    { value: "table", icon: Table2, ariaLabel: "Table" },
                    { value: "cards", icon: LayoutGrid, ariaLabel: "Cards" },
                  ]}
                />
                <Segmented
                  variant="square"
                  label="Layout"
                  items={[
                    { value: "table", icon: Table2, ariaLabel: "Table" },
                    { value: "board", icon: Columns3, ariaLabel: "Board" },
                  ]}
                />
                <Segmented variant="text" label="Calendar view" items={[{ value: "week", label: "week" }, { value: "month", label: "month" }]} />
                <Segmented variant="soft" label="Reply or internal note" items={[{ value: "reply", label: "Reply" }, { value: "note", label: "Internal note" }]} />
              </Specimen>
            </Section>

            {/* ── A toolbar ── */}
            <Section id="surfaces" title="Surfaces" description="Toolbar, cards, panels, metrics, lists, bars and legends.">
              <Specimen name="Toolbar · ToolbarGroup · VDivider" note="the 44px second bar (Leads)">
                <div className="w-full overflow-hidden rounded-md border border-borderDark">
                  <Toolbar
                    start={
                      <FilterTabs
                        label="Leads"
                        items={[
                          { value: "open", label: "Open", count: 28 },
                          { value: "mine", label: "My leads", count: 8 },
                          { value: "won", label: "Won", count: 45 },
                          { value: "lost", label: "Lost", count: 15 },
                          { value: "all", label: "All", count: 88 },
                        ]}
                      />
                    }
                    end={
                      <ToolbarGroup>
                        <Segmented
                          variant="icon"
                          label="Layout"
                          items={[
                            { value: "table", icon: Table2, ariaLabel: "Table view" },
                            { value: "kanban", icon: SquareKanban, ariaLabel: "Kanban view" },
                            { value: "forecast", icon: CalendarRange, ariaLabel: "Forecast view" },
                          ]}
                        />
                        <Button icon={Settings2}>Edit View</Button>
                        <VDivider hideBelow="md" />
                        <Button icon={CircleArrowDown}>Export</Button>
                        <VDivider />
                        <Button variant="primary" icon={Plus}>
                          New lead
                        </Button>
                      </ToolbarGroup>
                    }
                  />
                  <StatStrip
                    label="Pipeline summary"
                    className="border-b-0"
                    items={[
                      { label: "Open pipeline", value: "$1,191,240", caption: "28 open leads" },
                      { label: "Weighted", value: "$362,922", caption: "Value × probability" },
                      { label: "Win rate", value: "60%", caption: "6 of 10 closed in 90 days" },
                      { label: "Days to close", value: "43", caption: "Average for won leads" },
                    ]}
                  />
                </div>
              </Specimen>
              <Specimen name="SectionHead · Card interactive" col>
                <SectionHead title="Previous chats">
                  <Button icon={RefreshCw}>Refresh</Button>
                  <VDivider height="h-4" spacing="mx-1" className="!mx-0" />
                  <Button icon={Maximize2}>Expand</Button>
                </SectionHead>
                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
                  {["Generate a quarterly sales report for Acme Corp", "Analyze customer feedback trends for Q2", "Create follow up reminders for overdue invoices"].map((t, i) => (
                    <Card key={t} interactive className="flex flex-col gap-3 text-left">
                      <span className="flex items-center gap-1.5">
                        {(["Rune", "Theo", "Clara"] as const).slice(0, i + 1).map((a) => (
                          <AgentMark key={a} agent={a} />
                        ))}
                      </span>
                      <span className="truncate text-caption leading-4 text-textSecondary">{t}</span>
                    </Card>
                  ))}
                </div>
              </Specimen>
              <Specimen name="DashGrid · DashCell · StatTile · Panel · PanelLink" note="12 columns, 64px rows (Home)">
                <div className="w-full rounded-lg bg-panelBg/50 p-4">
                  <DashGrid>
                    <DashCell w={3} w6={2} w2={1} h={2}>
                      <StatTile href="/contracts" label="Annual recurring revenue" value="$3,215,520" caption="51 live contracts" />
                    </DashCell>
                    <DashCell w={3} w6={2} w2={1} h={2}>
                      <StatTile href="/customers" label="Customers" value="51" caption="with a live contract" />
                    </DashCell>
                    <DashCell w={6} w6={2} w2={2} h={2}>
                      <StatTile
                        href="/balances"
                        label="Owed to you"
                        value="$186,250"
                        caption={
                          <span>
                            <span className="text-red-600 dark:text-red-400">$81,120</span> overdue
                          </span>
                        }
                      />
                    </DashCell>
                    <DashCell w={8} w6={4} w2={2} h={4}>
                      <Panel
                        title="Collected vs invoiced"
                        actions={
                          <>
                            <Segmented
                              label="Time range"
                              defaultValue="12"
                              items={[
                                { value: "3", label: "3M", ariaLabel: "Last 3 months" },
                                { value: "6", label: "6M", ariaLabel: "Last 6 months" },
                                { value: "12", label: "12M", ariaLabel: "Last 12 months" },
                              ]}
                            />
                            <PanelLink href="/transactions">Transactions</PanelLink>
                          </>
                        }
                      >
                        <div className="flex min-w-0 flex-col gap-2 px-4 pt-3 pb-2">
                          <LineLegend items={[{ label: "Collected", color: "var(--series-1)" }, { label: "Invoiced", color: "var(--series-2)" }]} />
                          <EmptyNote>Chart area (each page draws its own chart).</EmptyNote>
                        </div>
                      </Panel>
                    </DashCell>
                    <DashCell w={4} w6={2} w2={2} h={4}>
                      <Panel title="Invoices" divided={false} headingLevel={3} actions={<PanelLink>View all</PanelLink>}>
                        <div className="flex flex-col gap-3 px-4 pb-4">
                          <StackedBar
                            segments={[
                              { value: 70560, color: "var(--color-green-500, #22c55e)" },
                              { value: 17640, color: "var(--color-amber-500, #f59e0b)" },
                              { value: 8000, color: "var(--color-red-500, #ef4444)" },
                            ]}
                          />
                          <Legend
                            items={[
                              { label: "Paid", color: "var(--color-green-500, #22c55e)", value: "$70,560" },
                              { label: "Open", color: "var(--color-amber-500, #f59e0b)", value: "$17,640" },
                              { label: "Overdue", color: "var(--color-red-500, #ef4444)", value: "$8,000" },
                            ]}
                          />
                        </div>
                      </Panel>
                    </DashCell>
                  </DashGrid>
                </div>
              </Specimen>
              <Specimen name="MetricCard">
                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
                  <MetricCard label="Value" value="$184,200" caption="Enterprise · 307 seats" />
                  <MetricCard label="Probability" value="10%" caption="New" />
                  <MetricCard label="Expected close" value="Dec 24" caption="in 9 days" />
                </div>
              </Specimen>
              <Specimen name="GroupHeading · ListCard · ListItem" note="Inbox rows" col>
                <GroupHeading>Today</GroupHeading>
                <ListCard className="w-full">
                  {[
                    ["TK-1160 assigned to you", "Can we pay this invoice in two parts? · Luminary Systems", "Luminary Systems", 5, "10:25 AM"],
                    ["Reply TK-1159 within 3m", "How do we add a new teammate? · Dynamo Systems · unassigned", "Dynamo Systems", 5, "10:00 AM"],
                  ].map(([title, line, company, mesh, time]) => (
                    <ListItem key={title as string}>
                      <div className="flex min-w-0 items-center gap-3 md:w-[34%] md:shrink-0">
                        <FileText className="size-4 shrink-0 text-textMuted" />
                        <span className="truncate text-label leading-5 font-medium text-textPrimary transition-colors">{title}</span>
                      </div>
                      <p className="min-w-0 flex-1 truncate pl-7 text-label leading-5 text-textMuted md:pl-0">{line}</p>
                      <div className="hidden shrink-0 items-center gap-3 md:flex">
                        <EntityChip href="/customers/18" mesh={mesh as 5}>
                          {company}
                        </EntityChip>
                        <UnreadDot />
                        <span className="w-16 text-right text-caption text-textMuted tabular-nums">{time}</span>
                      </div>
                    </ListItem>
                  ))}
                </ListCard>
              </Specimen>
              <Specimen name="ProgressBar size=xs · sm · md · Probability" col>
                <div className="flex items-center gap-6">
                  <ProgressBar value={25} />
                  <ProgressBar value={75} />
                  <Probability value={50} />
                </div>
                <div className="flex w-full max-w-[480px] items-center gap-3">
                  <span className="w-20 text-body text-textPrimary">Rune</span>
                  <ProgressBar size="sm" value={56} />
                  <span className="w-24 text-right text-label text-textSecondary tabular-nums">
                    7,420 <span className="text-textMuted">(56%)</span>
                  </span>
                </div>
                <div className="w-full max-w-[480px]">
                  <ProgressBar size="md" value={67} marker={80} />
                </div>
              </Specimen>
              <Specimen name="HDivider">
                <HDivider />
              </Specimen>
            </Section>

            {/* ── Forms ── */}
            <Section id="forms" title="Forms" description="Inputs focus by darkening their border; checkboxes and switches use the brand colour.">
              <Specimen name="Field · FieldLabel · Input variant=field" note="drawer forms">
                <div className="grid w-full max-w-[480px] grid-cols-1 gap-3">
                  <Field label="Name">
                    <Input placeholder="e.g. Nova" />
                  </Field>
                  <Field label="Role">
                    <Input placeholder="e.g. Renewals & upsell" />
                  </Field>
                </div>
              </Specimen>
              <Specimen name="Input variant=settings · inline · sm · InputSuffix">
                <Input variant="settings" defaultValue="Locally inc." aria-label="Workspace name" />
                <InputSuffix suffix=".poneglyph.app" defaultValue="locally" aria-label="Workspace URL" />
                <div className="flex w-full max-w-[480px]">
                  <Input variant="inline" defaultValue="B2B" aria-label="Rename B2B" />
                </div>
                <label className="flex shrink-0 items-center gap-1.5 text-caption text-textMuted">
                  <Input variant="sm" type="number" defaultValue={25} aria-label="Win probability" />%
                </label>
              </Specimen>
              <Specimen name="SearchField size=sm · lg · Textarea">
                <SearchField placeholder="Search people" />
                <SearchField size="lg" placeholder="Search events" />
                <Textarea rows={3} placeholder="name@company.com, another@company.com" className="max-w-[480px]" />
              </Specimen>
              <Specimen name="SelectTrigger" note="the closed select; menus live in components/overlay">
                <SelectTrigger value="US dollar (USD)" aria-label="Currency" />
                <SelectTrigger value="Net 30" aria-label="Payment terms" />
              </Specimen>
              <Specimen name="SelectTrigger size=sm" note="32px, 13px text, full width (New task drawer: Company, Linked to)">
                <span className="w-[407px]">
                  <SelectTrigger size="sm" placeholder value="Choose a company" aria-label="Company" />
                </span>
                <span className="w-[407px]">
                  <SelectTrigger size="sm" placeholder disabled value="Pick a company first" aria-label="Linked to" />
                </span>
              </Specimen>
              <Specimen name="Checkbox · TaskCheckbox · NativeCheckbox · Switch">
                <Checkbox aria-label="Unchecked" />
                <Checkbox aria-label="Checked" defaultChecked />
                <IndeterminateDemo />
                <VDivider />
                <TaskCheckbox checked={task} onChange={setTask} label="Mark done" />
                <TaskCheckbox checked label="Done" />
                <VDivider />
                <NativeCheckbox defaultChecked aria-label="Owner can view" />
                <NativeCheckbox aria-label="Member can view" />
                <VDivider />
                <Switch label="On" defaultChecked />
                <Switch label="Off" />
                <Switch label="Disabled" disabled />
              </Specimen>
              <Specimen name="RadioCard · PreviewCard" col>
                <div role="radiogroup" aria-label="Model" className="grid w-full max-w-[480px] grid-cols-2 gap-2">
                  <RadioCard selected={radio === "auto"} onClick={() => setRadio("auto")} title="Auto" description="Picks the right model for each request" />
                  <RadioCard selected={radio === "fast"} onClick={() => setRadio("fast")} title="Fast" description="Quick answers and simple lookups" />
                </div>
                <div role="radiogroup" aria-label="Font" className="grid w-full max-w-[714px] grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <PreviewCard selected={font === "inter"} onClick={() => setFont("inter")} preview="Aa" title="Inter" description="Sans serif" />
                  <PreviewCard selected={font === "serif"} onClick={() => setFont("serif")} preview="Aa" previewStyle={{ fontFamily: "var(--font-serif-family)" }} title="Hedvig" description="Serif" />
                  <PreviewCard selected={font === "mono"} onClick={() => setFont("mono")} preview="Aa" previewStyle={{ fontFamily: "ui-monospace, monospace" }} title="Mono" description="Mono" />
                </div>
              </Specimen>
              <Specimen name="ChoiceChip · Swatch shape=round · square">
                {["Today", "Tomorrow", "Next week"].map((c) => (
                  <ChoiceChip key={c} selected={choice === c.toLowerCase()} onClick={() => setChoice(c.toLowerCase())}>
                    {c}
                  </ChoiceChip>
                ))}
                <VDivider />
                <div role="radiogroup" aria-label="Accent colour" className="flex flex-wrap items-center gap-1.5">
                  {["#8E8E93", "#A78BFA", "#60A5FA", "#F472B6", "#FB923C", "#34D399"].map((c, i) => (
                    <Swatch key={c} label={c} color={c} selected={swatch === i} onClick={() => setSwatch(i)} />
                  ))}
                </div>
                <div role="radiogroup" aria-label="Logo colour" className="flex gap-1.5">
                  {[1, 4, 9, 13].map((n, i) => (
                    <Swatch key={n} label="Logo colour" shape="square" style={{ backgroundImage: `radial-gradient(circle at 75% 20%, #fff6 0%, transparent 60%)` }} color={["#e7b5b3", "#bfdbfe", "#ddd6fe", "#fce7f3"][i]} selected={i === 0} />
                  ))}
                </div>
              </Specimen>
            </Section>

            {/* ── Settings ── */}
            <Section id="settings" title="Settings" description="SettingsSection, SettingsPanel and SettingsRow as used on every settings page.">
              <Specimen name="SettingsSection · SettingsRow" col>
                <div className="flex w-full max-w-[756px] flex-col gap-10">
                  <SettingsSection title="Money & contracts" description="Defaults for new contracts and invoices.">
                    <SettingsRow title="Currency">
                      <SelectTrigger value="US dollar (USD)" aria-label="Currency" />
                    </SettingsRow>
                    <SettingsRow title="Payment terms" description="When new invoices are due.">
                      <SelectTrigger value="Net 30" aria-label="Payment terms" />
                    </SettingsRow>
                    <SettingsRow title="Workspace name">
                      <Input variant="settings" defaultValue="Locally inc." aria-label="Workspace name" />
                    </SettingsRow>
                  </SettingsSection>
                  <SettingsSection title="Custom branding" badge={<PlanBadge />} action={<Button variant="secondary">See plans</Button>} disabled>
                    <SettingsRow title="Enable custom branding" inline>
                      <Switch label="Enable custom branding" />
                    </SettingsRow>
                    <SettingsRow title="Round logo" description="We recommend a 72 × 72 px PNG. Used in the app as your workspace avatar.">
                      <Button variant="secondary">Add</Button>
                    </SettingsRow>
                  </SettingsSection>
                </div>
              </Specimen>
              <Specimen name="SettingsPanel" note="bare panel">
                <SettingsPanel className="w-full max-w-[756px]">
                  <SettingsRow title="Daily summary" description="A short digest at 8:00 AM." inline>
                    <Switch label="Daily summary" defaultChecked />
                  </SettingsRow>
                </SettingsPanel>
              </Specimen>
            </Section>

            {/* ── Record ── */}
            <Section id="detail" title="Record" description="The left column of a record page: header actions, tabs, properties and aside blocks.">
              <Specimen name="PropertyList · PropertyRow · AsideSection">
                <div className="w-[391px] max-w-full overflow-hidden rounded-md border border-borderDark">
                  <div className="flex flex-col gap-5 border-b border-borderDark p-5 pb-6">
                    <CompanyLogo mesh={6} size={48} rounded="rounded-lg border border-borderDark" />
                    <div className="flex flex-col gap-1.5">
                      <h3 className="text-title leading-6 font-medium text-textPrimary">Crescent Hotels</h3>
                      <span className="flex flex-wrap items-center gap-2 text-label text-textMuted tabular-nums">
                        LD-1003
                        <StagePill tone="neutral">New</StagePill>
                        <Chip tone="amber" icon={Moon}>
                          Quiet 15d
                        </Chip>
                      </span>
                    </div>
                    <div className="flex flex-row flex-wrap items-center gap-2">
                      <Button variant="outline" icon={Mail}>
                        Email
                      </Button>
                      <Button variant="outline" icon={Plus}>
                        Task
                      </Button>
                      <Button variant="outline" icon={Sparkles}>
                        Summarise
                      </Button>
                    </div>
                  </div>
                  <DetailTabs
                    items={[
                      { value: "details", label: "Details", icon: Layers },
                      { value: "contacts", label: "Contacts", icon: Users },
                    ]}
                  />
                  <PropertyList>
                    <PropertyRow icon={CircleDollarSign} label="Value">
                      <span className="tabular-nums">
                        $184,200<span className="text-textMuted"> / yr</span>
                      </span>
                    </PropertyRow>
                    <PropertyRow icon={Layers} label="Plan">
                      <span className="tabular-nums">Enterprise · 307 seats</span>
                    </PropertyRow>
                    <PropertyRow icon={Gauge} label="Probability">
                      <Probability value={10} />
                    </PropertyRow>
                    <PropertyRow icon={Megaphone} label="Source">
                      Event
                    </PropertyRow>
                    <PropertyRow icon={CircleUser} label="Owner">
                      <PersonCell n={17} name="Lily Sinh Katty" />
                    </PropertyRow>
                    <PropertyRow icon={Tag} label="Tags">
                      <span className="flex flex-wrap gap-1">
                        <TagChip tone="green">B2B</TagChip>
                        <TagChip tone="orange">Enterprise</TagChip>
                      </span>
                    </PropertyRow>
                  </PropertyList>
                  <AsideSection icon={Target} title="Pipeline" action={<Button variant="subtle" icon={Plus}>Upsell lead</Button>} className="border-t border-b-0">
                    <EmptyNote>No leads yet. Start an upsell lead for more seats, a bigger plan or an add-on.</EmptyNote>
                  </AsideSection>
                </div>
                <div className="flex flex-col gap-3">
                  <Eyebrow>Eyebrow</Eyebrow>
                  <EmptyNote>EmptyNote: Nothing due.</EmptyNote>
                </div>
              </Specimen>
            </Section>

            {/* ── Table ── */}
            <Section
              id="table"
              title="Table"
              description="DataTable: sticky check, number and first column, Calculate footer. Click a header for its menu (sort, filter, move, hide), drag a header or Alt + ←/→ to move it, drag its edge to resize (double-click resets). Click a footer cell for its figure. Tick a row to raise the selection bar; Esc clears it."
            >
              <Specimen name="rowHeight" note="compact 32 · default 40 · comfortable 52">
                <Segmented<RowHeight>
                  variant="text"
                  label="Row height"
                  value={rowHeight}
                  onChange={setRowHeight}
                  items={[
                    { value: "compact", label: "compact" },
                    { value: "default", label: "default" },
                    { value: "comfortable", label: "comfortable" },
                  ]}
                />
              </Specimen>
              <div className="relative flex h-[420px] flex-col overflow-hidden">
                <DataTable
                  label="Leads"
                  noun="lead"
                  columns={LEAD_COLUMNS}
                  rows={LEADS}
                  rowKey={(r) => r.id}
                  rowHeight={rowHeight}
                  movable
                  hideable
                  onFilterColumn={() => {}}
                  bulkActions={
                    <>
                      <SelectionAction
                        icon={CircleDot}
                        label="Stage"
                        done={barDone}
                        onClick={() => {
                          setBarDone(true);
                          setTimeout(() => setBarDone(false), 1800);
                        }}
                      />
                      <SelectionAction icon={UserRound} label="Owner" />
                      <SelectionAction icon={BellRing} label="Send reminder" disabled title="Only sent and overdue invoices get reminders" />
                      <SelectionDivider />
                      <SelectionAction icon={CircleArrowDown} label="Export" />
                      <SelectionAction icon={ClipboardCopy} ariaLabel="Copy" />
                      <SelectionAction icon={Trash2} ariaLabel="Delete" danger confirm={barConfirm ? "Delete 2?" : undefined} onClick={() => setBarConfirm((v) => !v)} />
                    </>
                  }
                />
              </div>
              <Specimen name="SelectionAction done · confirm · disabled" note="green tick after a bulk change · red second-click confirm · neutral-500 icon when disabled">
                <span className="flex items-center gap-0.5 rounded-2xl border border-white/10 bg-[#1c1c1c] p-1.5">
                  <SelectionAction icon={CircleDot} label="Stage" done />
                  <SelectionAction icon={CircleCheck} label="Mark as paid" disabled title="Only sent and overdue invoices in USD can be marked paid" />
                  <SelectionAction icon={Trash2} ariaLabel="Delete" danger confirm="Delete 2?" />
                </span>
              </Specimen>
              <Specimen name="CalculateButton · cell helpers" note="CellText, CellMoney, CellNameRole">
                <span className="w-40">
                  <CalculateButton />
                </span>
                <span className="w-40">
                  <CalculateButton on label="Count 50" />
                </span>
                <CellText>Referral</CellText>
                <CellText tone="secondary">Today</CellText>
                <CellMoney value="$70,800" unit="yr" />
                <CellNameRole name="Veronica Han" role="Founder & CEO" />
              </Specimen>
            </Section>
          </div>
        </ScrollBody>
      </PageBody>
      <style>{`@keyframes ds-slide { 0% { left: 0 } to { left: calc(100% - 8px) } }`}</style>
    </>
  );
}

function IndeterminateDemo() {
  return (
    <input
      type="checkbox"
      aria-label="Indeterminate"
      className="crm-check"
      ref={(el) => {
        if (el) el.indeterminate = true;
      }}
      readOnly
    />
  );
}
