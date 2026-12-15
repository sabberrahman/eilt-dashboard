"use client";

// "New task" drawer: title, company, linked record, due (quick chips or a date) and owner.
import { useEffect, useRef, useState } from "react";
import { ListPlus } from "lucide-react";
import { Input } from "@/components/ui/form";
import { cn } from "@/components/ui/cn";
import { OWNERS, ME, type Task } from "@/data/tasks";
import { TASK_COMPANIES } from "@/data/tasks-companies";
import { dueFromIso, isoDate } from "./logic";
import { Drawer, SelectBox, SelectContent, SelectItem, SelectRoot } from "@/components/overlay";

const CHIPS: [string, number][] = [
  ["Today", 0],
  ["Tomorrow", 1],
  ["In 3 days", 3],
  ["Next week", 7],
];

const Lbl = ({ id, children }: { id?: string; children: React.ReactNode }) => (
  <span id={id} className="text-tiny font-medium tracking-[0.04em] text-textMuted uppercase">
    {children}
  </span>
);

type Option = { value: string; label: string; icon?: React.ReactNode };

/** Form select: the shared select, sized like the drawer's inputs (32px, 13px text, no shadow). */
function Select({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  labelledBy,
}: {
  value: string | undefined;
  onChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  labelledBy: string;
}) {
  return (
    <SelectRoot value={value} onValueChange={onChange} disabled={disabled}>
      <SelectBox aria-labelledby={labelledBy} placeholder={placeholder} data-size="sm" className="h-control-lg min-w-0 !px-2.5 text-label !shadow-none" />
      <SelectContent className="max-h-[320px]">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.icon ? (
              <span className="flex items-center gap-2">
                {o.icon}
                {o.label}
              </span>
            ) : (
              o.label
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectRoot>
  );
}

const mesh = (n: number) => <span className={`size-3.5 shrink-0 rounded-chip mesh-g${n}`} />;

/** Values another page can open the drawer with (Messages: "Track a task", "Add a task"). */
export type NewTaskPrefill = {
  title?: string;
  /** Customer id (the index used in /customers/:id) or the company name. */
  company?: number | string;
  /**
   * Linked record: a full option ("CT-1002 · Scale plan subscription"), just its id ("CT-1002", "INV-00006"),
   * or "customer" for the company itself. Left out, it is the company's first record, as the reference does
   * when a task is tracked from a conversation.
   */
  linked?: string;
  /** "Today", "Tomorrow", "In 3 days", "Next week", or days from today. Default "Tomorrow". */
  due?: string | number;
  /** Owner number (OWNERS[].n). Default: the signed-in user. */
  owner?: number;
};

function fromPrefill(p: NewTaskPrefill = {}) {
  let company: string | undefined;
  if (typeof p.company === "number" && TASK_COMPANIES[p.company]) company = String(p.company);
  else if (typeof p.company === "string") {
    const i = TASK_COMPANIES.findIndex((c) => c.name.toLowerCase() === p.company!.toString().toLowerCase());
    if (i >= 0) company = String(i);
  }
  const co = company !== undefined ? TASK_COMPANIES[Number(company)] : undefined;
  let linked: string | undefined;
  if (co) {
    const want = p.linked?.trim();
    if (want === "customer") linked = `customer:${company}`;
    else if (want) linked = co.linked.find((l) => l === want || l.split(" · ")[0] === want) ?? `customer:${company}`;
    else linked = co.linked[0] ?? `customer:${company}`;
  }
  const preset = typeof p.due === "string" ? p.due.toLowerCase() : undefined;
  const due = typeof p.due === "number" ? p.due : (CHIPS.find(([l]) => l.toLowerCase() === preset)?.[1] ?? 1);
  return { title: p.title ?? "", company, linked, due, owner: String(p.owner ?? ME) };
}

export function NewTaskDrawer({
  open,
  onClose,
  onAdd,
  nextId,
  prefill,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (t: Task) => void;
  nextId: string;
  /** Read each time the drawer opens. */
  prefill?: NewTaskPrefill;
}) {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState<string>();
  const [linked, setLinked] = useState<string>();
  const [due, setDue] = useState(1);
  const [owner, setOwner] = useState(String(ME));
  const input = useRef<HTMLInputElement>(null);

  // Fill the form as the drawer opens (during render, so the first frame already shows it).
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      const v = fromPrefill(prefill);
      setTitle(v.title);
      setCompany(v.company);
      setLinked(v.linked);
      setDue(v.due);
      setOwner(v.owner);
    }
  }
  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);

  const co = company !== undefined ? TASK_COMPANIES[Number(company)] : undefined;
  const close = () => onClose();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    let ref: Task["ref"] = { kind: "customer", label: co?.name ?? "No company", mesh: co?.mesh ?? 2 };
    let sub = co ? `Customer · ${co.name}` : "No linked record";
    let href = co ? `/customers/${company}` : "/tasks";
    if (linked && !linked.startsWith("customer:")) {
      const [id, rest] = linked.split(" · ");
      if (id.startsWith("CT-")) {
        ref = { kind: "contract", label: id };
        sub = rest;
        href = `/contracts/${id}`;
      } else {
        ref = { kind: "invoice", label: id };
        sub = `Invoice ${id}`;
        href = `/invoices?open=${id}`;
      }
    }
    onAdd({ id: nextId, title: title.trim(), sub, href, ref, due, owner: Number(owner) });
    close();
  };

  return (
    <Drawer open={open} onOpenChange={(o) => !o && close()} label="New task" icon={<ListPlus />} width={440} minWidth={380}>
      <form aria-label="New task details" onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
          <label className="flex flex-col gap-2">
            <Lbl>Task</Lbl>
            <Input ref={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Send renewal pricing" />
          </label>
          <div className="flex flex-col gap-2">
            <Lbl id="nt-company">Company</Lbl>
            <Select
              labelledBy="nt-company"
              value={company}
              onChange={(v) => {
                setCompany(v);
                setLinked(`customer:${v}`);
              }}
              placeholder="Choose a company"
              options={TASK_COMPANIES.map((c, i) => ({ value: String(i), label: c.name, icon: mesh(c.mesh) }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Lbl id="nt-record">Linked to</Lbl>
            <Select
              key={company ?? "none"}
              labelledBy="nt-record"
              value={linked}
              onChange={setLinked}
              disabled={!co}
              placeholder="Pick a company first"
              options={co ? [{ value: `customer:${company}`, label: co.name }, ...co.linked.map((l) => ({ value: l, label: l }))] : []}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Lbl>Due</Lbl>
            <div className="flex flex-wrap items-center gap-1.5">
              {CHIPS.map(([label, d]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={due === d}
                  onClick={() => setDue(d)}
                  className={cn(
                    "inline-flex h-6.5 items-center rounded-md border px-2.5 text-caption transition-colors",
                    due === d ? "border-brand bg-brand text-brandFg" : "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <Input aria-label="Due date" type="date" className="tabular-nums" value={isoDate(due)} onChange={(e) => setDue(dueFromIso(e.target.value))} />
          </div>
          <div className="flex flex-col gap-2">
            <Lbl id="nt-owner">Owner</Lbl>
            <Select labelledBy="nt-owner" value={owner} onChange={setOwner} options={OWNERS.map((o) => ({ value: String(o.n), label: o.name }))} />
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-borderDark px-4 py-3">
          <button type="button" onClick={close} className="h-button rounded-md px-3 text-label text-textSecondary transition-colors hover:bg-panelBg">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim()}
            className="flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
          >
            Add task
          </button>
        </div>
      </form>
    </Drawer>
  );
}
