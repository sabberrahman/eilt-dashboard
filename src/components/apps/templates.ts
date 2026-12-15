// "Use" on an app's workflow template: a draft workflow (trigger → Send webhook → Inbox notification)
// added to the workflows store, opened in the builder like the reference (/workflows/WF-100…).
import type { WfTplStep } from "@/data/workflows-library";
import type { AppFeature, AppItem } from "@/data/apps";
import { draftFromTemplate } from "@/components/workflows/drafts";
import { createDraft } from "@/components/workflows/store";

/** Trigger per template slot: [title, icon, detail]. Slot n uses APP_TRIGGERS[n] for its card chip. */
const TRIGGER_STEPS: [string, string, string][] = [
  ["Contract is signed", "file-pen-line", "Contract is signed"],
  ["Schedule", "clock", "Schedule · Mon 08:00"],
  ["Invoice becomes overdue", "receipt-text", "Invoice becomes overdue"],
  ["Contract enters renewal window", "timer-reset", "Contract enters renewal window"],
];

/** Creates the draft and returns its builder path. */
export function createAppDraft(app: AppItem, f: AppFeature, i: number) {
  const [title, icon, detail] = TRIGGER_STEPS[i % TRIGGER_STEPS.length];
  const flow: WfTplStep[] = [
    ["When", title, icon, "blue", detail],
    ["Send webhook", "Send webhook", "webhook", "white", `${f.title} in ${app.name} for {customer}`],
    ["Inbox notification", "Inbox notification", "bell", "emerald", `${app.name}: ${f.title.toLowerCase()} for {customer}`],
  ];
  const name = `${f.title} with ${app.name}`;
  const id = createDraft(
    draftFromTemplate({ category: "Apps", trigger: icon, steps: [], title: name, desc: f.desc, when: "", starts: detail, flow }),
  );
  return { name, path: `/workflows/${id}` };
}
