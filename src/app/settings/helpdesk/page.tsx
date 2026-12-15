"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Switch, cn } from "@/components/ui";
import { Select } from "@/components/overlay";
import { Collapse, CommitInput, SmallButton, done, selectW } from "@/components/settings-b/bits";
import { CLOSES, DAYS, FIRST_REPLY, HOURS, OPENS, QUEUES, SAVED_REPLIES, SOLVED, SUPPORT_ADDRESS, TARGETS, type SavedReply } from "@/data/settings-b-helpdesk";

const opts = (list: string[]) => list.map((v) => ({ value: v, label: v }));
const CHIP = "flex h-7 animate-fade-in items-center gap-1 rounded-full border border-borderDark bg-appBg pr-1 pl-3 text-label text-textPrimary";
const CHIP_X = "flex size-5 items-center justify-center rounded-full text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary disabled:opacity-40";
let seq = 5;

function Queues() {
  const [queues, setQueues] = useState(QUEUES);
  const [draft, setDraft] = useState("");
  const add = () => {
    const q = draft.trim();
    if (!q) return;
    if (!queues.some((x) => x.toLowerCase() === q.toLowerCase())) {
      setQueues((all) => [...all, q]);
      done(`Added the ${q} queue`);
    }
    setDraft("");
  };
  return (
    <SettingsSection id="setting-helpdesk-queues" title="Queues" description="Tickets are sorted into a queue. The first one is where new tickets go.">
      <ul className="flex flex-wrap gap-2 px-4 py-4 md:px-5">
        {queues.map((q, i) => (
          <li key={q} className={CHIP}>
            {q}
            {i === 0 && <span className="text-caption text-textMuted">· default</span>}
            <button
              type="button"
              aria-label={`Remove ${q}`}
              disabled={queues.length <= 1}
              onClick={() => {
                setQueues((all) => all.filter((x) => x !== q));
                done(`Removed the ${q} queue`);
              }}
              className={CHIP_X}
            >
              <X className="size-3" />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 px-4 py-3 md:px-5">
        <input
          aria-label="New queue"
          placeholder="Add a queue, like Onboarding"
          maxLength={32}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          className="h-control-lg min-w-0 flex-1 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary transition-colors outline-none placeholder:text-textMuted focus:border-textMuted"
        />
        <SmallButton icon={Plus} onClick={add}>
          Add
        </SmallButton>
      </div>
    </SettingsSection>
  );
}

function Targets() {
  const [rows, setRows] = useState(TARGETS);
  const set = (plan: string, key: "reply" | "solved", v: string) => {
    setRows((all) => all.map((r) => (r.plan === plan ? { ...r, [key]: v } : r)));
    done(`${plan}: ${key === "reply" ? "first reply" : "solved"} within ${v}`);
  };
  return (
    <SettingsSection id="setting-helpdesk-targets" title="Targets by plan" description="How fast you promise a first reply and a solution, set by the customer's contract plan.">
      <div className="hidden grid-cols-[minmax(0,1fr)_180px_180px] gap-3 px-5 py-2.5 text-caption text-textMuted sm:grid">
        <span>Plan</span>
        <span>First reply within</span>
        <span>Solved within</span>
      </div>
      {rows.map((r) => (
        <div key={r.plan} id={`setting-helpdesk-target-${r.plan.toLowerCase()}`} data-setting={`helpdesk-target-${r.plan.toLowerCase()}`} className="grid grid-cols-2 items-center gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_180px_180px] md:px-5">
          <span className="col-span-2 text-body text-textPrimary sm:col-span-1">{r.plan}</span>
          <Select aria-label={`${r.plan}: first reply within`} value={r.reply} options={opts(FIRST_REPLY)} onValueChange={(v) => set(r.plan, "reply", v)} className={selectW("")} />
          <Select aria-label={`${r.plan}: solved within`} value={r.solved} options={opts(SOLVED)} onValueChange={(v) => set(r.plan, "solved", v)} className={selectW("")} />
        </div>
      ))}
    </SettingsSection>
  );
}

function BusinessHours() {
  const [opens, setOpens] = useState(HOURS.opens);
  const [closes, setCloses] = useState(HOURS.closes);
  const [days, setDays] = useState(DAYS);
  const onCount = days.filter((d) => d.on).length;
  return (
    <SettingsSection id="setting-helpdesk-hours" title="Business hours" description="Targets only count time inside these hours, in the workspace's time zone.">
      <SettingRow id="helpdesk-hours-time" title="Hours">
        <Select aria-label="Opens at" value={opens} options={opts(OPENS)} onValueChange={setOpens} className={selectW("sm:w-[110px]")} />
        <span className="text-label text-textMuted">to</span>
        <Select aria-label="Closes at" value={closes} options={opts(CLOSES)} onValueChange={setCloses} className={selectW("sm:w-[110px]")} />
      </SettingRow>
      <SettingRow id="helpdesk-hours-days" layout="stack" title="Days">
        <div role="group" aria-label="Working days" className="flex flex-wrap gap-1.5">
          {days.map((d) => (
            <button
              key={d.day}
              type="button"
              aria-pressed={d.on}
              disabled={d.on && onCount <= 1}
              onClick={() => setDays((all) => all.map((x) => (x.day === d.day ? { ...x, on: !x.on } : x)))}
              className={cn(
                "inline-flex h-6.5 items-center rounded-md border px-2.5 text-caption transition-colors",
                d.on ? "border-brand bg-brand text-brandFg" : "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg",
                "w-12 justify-center disabled:opacity-60",
              )}
            >
              {d.day}
            </button>
          ))}
        </div>
      </SettingRow>
    </SettingsSection>
  );
}

function Reply({ reply, open, onToggle, onChange, onRemove }: { reply: SavedReply; open: boolean; onToggle: () => void; onChange: (p: Partial<SavedReply>) => void; onRemove: () => void }) {
  return (
    <div className="flex flex-col px-4 py-3 md:px-5">
      <div className="flex items-center gap-2">
        <CommitInput
          aria-label="Saved reply title"
          value={reply.title}
          onCommit={(title) => onChange({ title })}
          className="-ml-1.5 h-8 min-w-0 flex-1 rounded-md bg-transparent px-1.5 text-body text-textPrimary transition-colors outline-none hover:bg-panelBg focus:bg-panelBg"
        />
        <button type="button" aria-expanded={open} onClick={onToggle} className="h-7 rounded-md px-2 text-label text-textSecondary transition-colors hover:bg-panelBg">
          {open ? "Done" : "Edit"}
        </button>
        <button
          type="button"
          aria-label={`Remove ${reply.title}`}
          onClick={onRemove}
          className="flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
      {!open && <p className="line-clamp-1 text-label text-textMuted">{reply.body.replace(/\s+/g, " ")}</p>}
      <Collapse open={open}>
        <textarea
          rows={5}
          aria-label={`${reply.title} text`}
          value={reply.body}
          onChange={(e) => onChange({ body: e.target.value })}
          className="mt-2 w-full resize-none rounded-md border border-borderDark bg-appBg p-2.5 text-label leading-6 text-textPrimary transition-colors outline-none focus:border-textMuted"
        />
      </Collapse>
    </div>
  );
}

function SavedReplies() {
  const [replies, setReplies] = useState(SAVED_REPLIES);
  const [open, setOpen] = useState<string[]>([]);
  const toggle = (id: string) => setOpen((all) => (all.includes(id) ? all.filter((x) => x !== id) : [...all, id]));
  return (
    <SettingsSection
      id="setting-helpdesk-replies"
      title="Saved replies"
      description="Answers you send often. {first} is the customer's first name and {me} is yours."
      action={
        <SmallButton
          icon={Plus}
          onClick={() => {
            const id = `r${seq++}`;
            setReplies((all) => [...all, { id, title: "New reply", body: "" }]);
            setOpen((all) => [...all, id]);
          }}
        >
          New reply
        </SmallButton>
      }
    >
      {replies.map((r) => (
        <Reply
          key={r.id}
          reply={r}
          open={open.includes(r.id)}
          onToggle={() => toggle(r.id)}
          onChange={(p) => setReplies((all) => all.map((x) => (x.id === r.id ? { ...x, ...p } : x)))}
          onRemove={() => {
            setReplies((all) => all.filter((x) => x.id !== r.id));
            done(`Removed “${r.title}”`);
          }}
        />
      ))}
    </SettingsSection>
  );
}

function EmailAndRatings() {
  const [address, setAddress] = useState(SUPPORT_ADDRESS);
  const [rating, setRating] = useState(true);
  return (
    <SettingsSection id="setting-helpdesk-more" title="Email and ratings">
      <SettingRow id="helpdesk-address" title="Support address" description="Emails sent to this address become tickets in the Support queue.">
        <CommitInput
          type="email"
          aria-label="Support address"
          value={address}
          onCommit={(v) => {
            setAddress(v);
            done(`Tickets now come from ${v}`);
          }}
          className="h-control-lg w-full rounded-md border border-borderDark bg-appBg px-2.5 text-body text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted sm:w-[300px]"
        />
      </SettingRow>
      <SettingRow id="helpdesk-survey" layout="inline" title="Ask for a rating" description="When a ticket is solved, the customer can rate the help from 1 to 5 and leave a comment.">
        <Switch
          label="Ask for a rating"
          checked={rating}
          onChange={(v) => {
            setRating(v);
            done(v ? "Customers are asked for a rating" : "No more rating requests");
          }}
        />
      </SettingRow>
    </SettingsSection>
  );
}

export default function HelpdeskSettings() {
  return (
    <SettingsScreen
      title="Helpdesk"
      intro="How support tickets are sorted, how fast your team promises to answer them and the replies you use most. Targets count business hours only."
    >
      <Queues />
      <Targets />
      <BusinessHours />
      <SavedReplies />
      <EmailAndRatings />
    </SettingsScreen>
  );
}
