"use client";

import { useMemo, useState } from "react";
import { Mail, MoreHorizontal, Send, UserMinus, UserPlus, X } from "lucide-react";
import { SettingsScreen, SettingsSection } from "@/components/settings";
import { avatarBg, Button, cn, SearchField, Textarea } from "@/components/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Select } from "@/components/overlay";
import { notify as toast } from "../plans/notify";
import { ASSIGNABLE, MEMBERS, ROLES, type Member, type Role } from "@/data/settings-a-people";

type Tab = "all" | "active" | "invited";
const TABS: Tab[] = ["all", "active", "invited"];
const ROLE_OPTIONS = ASSIGNABLE.map((r) => ({ value: r, label: r }));

function now() {
  return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** Bar used in the empty-state sketch. */
function Bar({ w, h, strong }: { w: string; h: number; strong?: boolean }) {
  return <span className={cn("block shrink-0 rounded-full", strong ? "bg-kbdBg dark:bg-white/12" : "bg-panelBg dark:bg-white/6")} style={{ width: w, height: h }} />;
}

/** Faces with a dashed "+" and two member lines (Nobody matches). */
function PeopleArt() {
  return (
    <div className="relative mb-6" aria-hidden>
      <div className="flex w-[260px] flex-col gap-3 rounded-xl border border-borderDark bg-card p-3.5 shadow-lg">
        <div className="flex items-center">
          {[1, 2, 6, 4].map((m, i) => (
            <span key={m} className={cn(`shrink-0 mesh-g${m} rounded-full border-2 border-card`, i && "-ml-2.5")} style={{ width: 28, height: 28 }} />
          ))}
          <span className="-ml-2.5 flex size-7 items-center justify-center rounded-full border border-dashed border-textMuted/60 bg-card">
            <span className="relative size-2.5">
              <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-textMuted" />
              <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-textMuted" />
            </span>
          </span>
        </div>
        {[
          { m: 1, w: "56%", pill: "border-blue-200 bg-blue-50 dark:border-blue-500/30 dark:bg-blue-500/10" },
          { m: 2, w: "44%", pill: "border-borderDark bg-panelBg dark:bg-white/6" },
        ].map((r) => (
          <div key={r.m} className="flex items-center gap-2.5">
            <span className={`shrink-0 mesh-g${r.m} rounded-full`} style={{ width: 18, height: 18 }} />
            <span className="flex flex-1 flex-col gap-1.5">
              <Bar w={r.w} h={6} strong />
              <Bar w="30%" h={5} />
            </span>
            <span className={cn("block h-[14px] shrink-0 rounded-full border", r.pill)} style={{ width: 34 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function MemberRow({ m, onRole, onRemove, onResend }: { m: Member; onRole: (r: Role) => void; onRemove: () => void; onResend: () => void }) {
  const label = m.name ?? m.email;
  const pending = !!m.invited;
  return (
    <li className="flex flex-col gap-3 border-t border-borderDark px-4 py-3 sm:flex-row sm:items-center md:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {pending ? (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed border-textMuted/50 bg-appBg">
            <Mail className="size-3.5 text-textMuted" />
          </span>
        ) : (
          <span className="size-8 shrink-0 rounded-full" style={avatarBg(m.avatar ?? 1)} />
        )}
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-2 truncate text-body text-textPrimary">
            {label}
            {pending && (
              <span className="inline-flex h-5 items-center rounded-md bg-amber-50 px-1.5 text-caption text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">Pending</span>
            )}
          </span>
          <span className="truncate text-label text-textMuted">{pending ? `Invited ${m.invited}` : `${m.email} · ${m.title}`}</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 sm:justify-end">
        {!pending && <span className="hidden w-28 text-right text-caption text-textMuted lg:inline">Active {m.active}</span>}
        {m.role === "Owner" ? (
          <>
            <span className="flex h-control-lg w-[140px] items-center px-2.5 text-body text-textSecondary">Owner</span>
            <span className="size-control-lg" />
          </>
        ) : (
          <>
            <Select aria-label={`Role for ${label}`} value={m.role} onValueChange={(v) => onRole(v as Role)} options={ROLE_OPTIONS} className="w-[140px]" />
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`More for ${label}`}
                className="flex size-control-lg items-center justify-center rounded-md transition-colors hover:bg-panelBg"
              >
                <MoreHorizontal className="size-4 text-textMuted" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {pending && (
                  <DropdownMenuItem icon={<Send />} onSelect={onResend}>
                    Resend invite
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem icon={<UserMinus />} destructive onSelect={onRemove}>
                  {pending ? "Revoke invite" : "Remove from workspace"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </li>
  );
}

export function PeopleSettings() {
  const [members, setMembers] = useState<Member[]>(MEMBERS);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [inviting, setInviting] = useState(false);
  const [emails, setEmails] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("Member");

  const counts = { all: members.length, active: members.filter((m) => !m.invited).length, invited: members.filter((m) => m.invited).length };
  const paid = members.filter((m) => m.role !== "Guest").length;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter(
      (m) =>
        (tab === "all" || (tab === "invited" ? !!m.invited : !m.invited)) &&
        (!q || `${m.name ?? ""} ${m.email} ${m.title ?? ""}`.toLowerCase().includes(q)),
    );
  }, [members, tab, query]);

  const addresses = emails.split(/[\s,;]+/).filter((e) => e.includes("@"));

  const send = () => {
    if (!addresses.length) return;
    const today = `Today, ${now()}`;
    setMembers((ms) => [...ms, ...addresses.map((email, i) => ({ id: `inv-${Date.now()}-${i}`, email, role: inviteRole, invited: today }))]);
    toast(`Invited ${addresses.length} ${addresses.length === 1 ? "person" : "people"}`);
    setEmails("");
    setInviting(false);
  };

  const update = (id: string, patch: Partial<Member>) => setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  return (
    <SettingsScreen title="People" intro={`${paid} paid seats · guests are free and only see the records shared with them.`}>
      <div
        inert={!inviting}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-(--motion-base) ease-smooth",
          inviting ? "grid-rows-[1fr] opacity-100" : "-mt-10 grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <section aria-label="Invite people" className="flex flex-col gap-3 rounded-panel border border-borderDark bg-card p-4 shadow-xs md:p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-body font-medium text-textPrimary">Invite people</h2>
              <button type="button" aria-label="Close" onClick={() => setInviting(false)} className="flex size-7 items-center justify-center rounded-md hover:bg-panelBg">
                <X className="size-4 text-textMuted" />
              </button>
            </div>
            <Textarea
              rows={2}
              aria-label="Email addresses"
              placeholder="name@company.com, another@company.com"
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
              }}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-label text-textMuted">Separate addresses with commas or spaces.</p>
              <div className="flex items-center gap-2">
                <Select aria-label="Role" value={inviteRole} onValueChange={(v) => setInviteRole(v as Role)} options={ROLE_OPTIONS} className="w-[130px]" />
                <Button variant="primary" className="h-control-lg" disabled={!addresses.length} onClick={send}>
                  Send invites
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>

      <SettingsSection
        title="Members"
        action={
          !inviting && (
            <Button variant="primary" icon={UserPlus} onClick={() => setInviting(true)}>
              Invite people
            </Button>
          )
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 md:px-4">
          <div role="tablist" aria-label="Member status" className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn(
                  "flex h-control items-center gap-1.5 rounded-md border px-2.5 text-label capitalize transition-colors",
                  tab === t ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg",
                )}
              >
                {t}
                <span className="text-caption text-textMuted tabular-nums">{counts[t]}</span>
              </button>
            ))}
          </div>
          <SearchField placeholder="Search people" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {shown.length ? (
          <ul id="setting-members" data-setting="members">
            {shown.map((m) => (
              <MemberRow
                key={m.id}
                m={m}
                onRole={(role) => {
                  update(m.id, { role });
                  toast(`${m.name ?? m.email}: ${role}`);
                }}
                onRemove={() => {
                  setMembers((ms) => ms.filter((x) => x.id !== m.id));
                  toast(m.invited ? `Invite to ${m.email} revoked` : `${m.name} removed`);
                }}
                onResend={() => toast(`Invite resent to ${m.email}`)}
              />
            ))}
          </ul>
        ) : (
          <div className="py-6">
            <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
              <PeopleArt />
              <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">Nobody matches</h2>
              <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Try another name or email.</p>
            </div>
          </div>
        )}
      </SettingsSection>

      <SettingsSection title="Roles" description="What each role can do. Change the details in Security & Permissions.">
        {ROLES.map((r) => (
          <div key={r.role} className="flex items-center justify-between gap-4 px-4 py-3 md:px-5">
            <div className="flex flex-col gap-0.5">
              <span className="text-body text-textPrimary">{r.role}</span>
              <span className="text-label text-textMuted">{r.text}</span>
            </div>
            <span className="text-caption text-textMuted tabular-nums">{members.filter((m) => m.role === r.role).length}</span>
          </div>
        ))}
      </SettingsSection>
    </SettingsScreen>
  );
}

