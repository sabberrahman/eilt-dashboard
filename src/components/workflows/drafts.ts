// Drafts made from a template or by Rune from a sentence. They borrow block settings from the sample
// workflows where a block of the same kind exists.
import { WORKFLOWS, type WfStep, type Workflow } from "@/data/workflows";
import { STEP_LIBRARY, type WfTemplate, type WfTplStep } from "@/data/workflows-library";
import { newBlock } from "./model";

function sample(label: string, title: string) {
  let byLabel: WfStep | undefined;
  for (const w of WORKFLOWS)
    for (const s of w.steps) {
      if (s.label === label && s.title === title) return s;
      if (!byLabel && s.label === label) byLabel = s;
    }
  return byLabel;
}

function fromTpl([label, title, icon, tone, detail]: WfTplStep): WfStep {
  if (label === "When") {
    const s = sample("When", title);
    return { label, title, category: s?.category ?? "Trigger · Sales, billing and support", icon, tone, detail, fields: s?.fields ?? [] };
  }
  const s = sample(label, title);
  if (s) return { ...s, branches: undefined, problem: undefined, title, icon, tone, detail };
  const b = STEP_LIBRARY.flatMap((g) => g.items).find((x) => x.title === label);
  const made = b ? newBlock(b) : { label, title, category: "Logic", icon, tone, detail, fields: [] };
  return { ...made, label, title, icon, tone, detail };
}

function draft(name: string, description: string, steps: WfStep[]): Omit<Workflow, "id"> {
  const trigger = steps[0];
  return {
    name,
    description,
    on: false,
    trigger: trigger?.title ?? "",
    schedule: "When it happens",
    chips: steps.slice(1).map((s) => [s.title, s.icon]),
    connect: false,
    lastRun: "Never",
    owner: "Jane Moore",
    avatar: 3,
    card: { icon: trigger?.icon ?? "zap", tone: "blue", pill: trigger?.title ?? "", pillTitle: trigger?.title ?? "" },
    steps,
    runs: [],
    rune: "",
    version: "",
  };
}

export function draftFromTemplate(t: WfTemplate): Omit<Workflow, "id"> {
  const steps = t.flow.map(fromTpl);
  if (t.branches) {
    const last = steps[steps.length - 1];
    steps[steps.length - 1] = { ...last, branches: t.branches.map((b) => ({ label: b.label, steps: b.steps.map(fromTpl) })) };
  }
  return draft(t.title, t.desc, steps);
}

/** What Rune builds from a sentence in the demo: an overdue-invoice flow (the reference answers every prompt this way). */
export function draftFromPrompt(prompt: string): Omit<Workflow, "id"> {
  const name = prompt.trim().split(/\s+/).slice(0, 6).join(" ");
  const steps: WfStep[] = [
    fromTpl(["When", "Invoice becomes overdue", "receipt-text", "blue", "Invoice becomes overdue"]),
    fromTpl(["Filter", "Filter", "funnel", "amber", "Days late >= 14"]),
    fromTpl(["Send email", "Send email", "mail", "white", "About {title}"]),
    { ...fromTpl(["Inbox notification", "Inbox notification", "bell", "emerald", "Customer › Name – id"]), problem: "Uses data that's no longer available" },
  ];
  return draft(name, prompt.trim(), steps);
}

/** The checklist Rune shows while it builds. */
export const BUILD_PLAN = ["Starts when an invoice becomes overdue", "Adds 1 rule to narrow it down", "Adds 2 steps"];
