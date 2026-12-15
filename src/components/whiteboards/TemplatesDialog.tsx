"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, LayoutTemplate, Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger, MenuButton } from "@/components/overlay/Popover";
import { TEMPLATES, TEMPLATE_CATEGORIES, type Template } from "@/data/whiteboards-templates";
import { RECORD_CATALOG } from "@/data/whiteboards-records";
import { BoardThumb } from "./BoardSvg";
import { WbDialog } from "./WbDialog";
import { createBoard } from "./store";
import type { Board } from "./model";

const CUSTOMERS = RECORD_CATALOG.filter((r) => r.kind === "customer");

/** A board made from a template, optionally filled in for a customer. */
export function boardFromTemplate(t: Template, customer?: { name: string; mesh: number } | null): Partial<Board> {
  const objects = t.objects.map((o) =>
    customer && o.type === "text" && o.z === Math.min(...t.objects.filter((x) => x.type === "text").map((x) => x.z))
      ? { ...o, text: `${customer.name} · ${o.text}` }
      : { ...o },
  );
  return {
    name: customer ? `${customer.name} ${t.name.toLowerCase()}` : t.name,
    customer: customer ?? null,
    objects,
    connectors: t.connectors.map((c) => ({ ...c })),
  };
}

function TemplateCard({ t, onOpen }: { t: Template; onOpen: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="group flex w-full flex-col overflow-hidden rounded-xl border border-borderDark bg-card text-left transition-[border-color,box-shadow] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-textMuted/40 focus-visible:outline-none"
      >
        <BoardThumb board={t} className="aspect-[16/10] border-b border-borderDark" />
        <span className="flex flex-col gap-0.5 p-3">
          <span className="text-label text-textPrimary">{t.name}</span>
          <span className="line-clamp-2 text-caption text-textMuted">{t.description}</span>
        </span>
      </button>
    </li>
  );
}

export function TemplatesDialog({
  open,
  onOpenChange,
  initial,
  onUse,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: string | null;
  /** Apply to an existing (empty) board rather than creating a new one. */
  onUse?: (b: Partial<Board>) => void;
}) {
  const router = useRouter();
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string | null>(initial ?? null);
  const [customer, setCustomer] = useState<{ name: string; mesh: number } | null>(null);
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setPicked(initial ?? null);
      setCustomer(null);
    }
  }

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return TEMPLATES.filter((t) => (cat === "All" || t.category === cat) && (!s || `${t.name} ${t.description}`.toLowerCase().includes(s)));
  }, [cat, q]);
  const t = TEMPLATES.find((x) => x.id === picked);

  const use = () => {
    if (!t) return;
    const init = boardFromTemplate(t, customer);
    onOpenChange(false);
    if (onUse) onUse(init);
    else router.push(`/whiteboards/${createBoard(init).id}`);
  };

  const navBtn = (label: string, count: number) => (
    <button
      key={label}
      type="button"
      aria-pressed={cat === label}
      onClick={() => setCat(label)}
      className="flex h-control-lg shrink-0 items-center gap-2 rounded-lg px-2.5 text-left text-label whitespace-nowrap text-textSecondary transition-colors hover:bg-panelBg aria-pressed:bg-panelBg aria-pressed:text-textPrimary"
    >
      <span className="flex-1">{label}</span>
      <span className="text-caption text-textMuted tabular-nums">{count}</span>
    </button>
  );

  return (
    <WbDialog
      open={open}
      onOpenChange={onOpenChange}
      width={1040}
      title="Templates"
      description="Boards for sales and customer teams. Fill one in for a customer to start with their records."
    >
      {!t ? (
        <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-[180px_1fr]">
          <nav aria-label="Categories" className="flex gap-1 overflow-x-auto md:flex-col">
            {navBtn("All", TEMPLATES.length)}
            {TEMPLATE_CATEGORIES.map((c) => navBtn(c, TEMPLATES.filter((x) => x.category === c).length))}
          </nav>
          <div className="flex min-h-0 flex-col gap-3">
            <label className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-borderDark px-3 focus-within:border-textMuted">
              <Search className="size-4 shrink-0 text-textMuted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search templates"
                aria-label="Search templates"
                className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
              />
            </label>
            <ul className="-mx-1 grid min-h-0 grid-cols-1 gap-3 overflow-y-auto px-1 pb-1 sm:grid-cols-2 md:h-[min(520px,calc(100dvh-260px))] lg:grid-cols-3">
              {list.map((x) => (
                <TemplateCard key={x.id} t={x} onOpen={() => setPicked(x.id)} />
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto md:grid-cols-[1fr_300px]">
          <div className="flex min-w-0 flex-col gap-3">
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="flex items-center gap-1.5 self-start rounded-md px-1 text-label text-textSecondary transition-colors hover:text-textPrimary"
            >
              <ArrowLeft className="size-4" />
              All templates
            </button>
            <BoardThumb key={t.id} board={t} className="aspect-[16/10] animate-fade-in rounded-xl border border-borderDark" />
          </div>
          <div className="flex flex-col gap-4 md:pt-9">
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-caption text-textMuted">
                <LayoutTemplate className="size-3.5" />
                {t.category}
              </span>
              <h3 className="text-title leading-7 font-medium text-textPrimary">{t.name}</h3>
              <p className="text-label text-textSecondary">{t.description}</p>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-caption text-textMuted">When to use it</span>
              <p className="text-label text-textPrimary">{t.when}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-caption text-textMuted">What&apos;s inside</span>
              <ul className="flex flex-wrap gap-1.5">
                {t.inside.map((c) => (
                  <li key={c} className="rounded-full border border-borderDark px-2.5 py-0.5 text-caption text-textSecondary">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-caption text-textMuted">Use with a customer (optional)</span>
              <Popover>
                <PopoverTrigger asChild>
                  <button type="button" className="flex items-center gap-2 text-left data-[state=open]:border-textMuted">
                    {customer && <span className={`size-4 shrink-0 rounded-[4px] mesh-g${customer.mesh}`} />}
                    <span className={`min-w-0 flex-1 truncate ${customer ? "text-textPrimary" : "text-textMuted"}`}>{customer?.name ?? "Choose a customer"}</span>
                    <ChevronDown className="size-4 shrink-0 text-textMuted" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="max-h-72 w-72 overflow-y-auto">
                  <MenuButton selected={!customer} onClick={() => setCustomer(null)}>
                    No customer
                  </MenuButton>
                  {CUSTOMERS.map((c) => (
                    <MenuButton
                      key={c.title}
                      selected={customer?.name === c.title}
                      icon={<span className={`size-4 shrink-0 rounded-[4px] mesh-g${c.mesh}`} />}
                      onClick={() => setCustomer({ name: c.title, mesh: c.mesh ?? 1 })}
                    >
                      {c.title}
                    </MenuButton>
                  ))}
                </PopoverContent>
              </Popover>
              <p className="text-caption text-textMuted">Fills in their name, people and contracts, and links the board to them.</p>
            </div>
            <button type="button" onClick={use} className="mt-auto h-control-lg rounded-lg bg-brand px-3.5 text-label font-medium text-brandFg">
              Use template
            </button>
          </div>
        </div>
      )}
    </WbDialog>
  );
}
