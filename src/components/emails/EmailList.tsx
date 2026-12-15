"use client";

import { Archive, Mail, MailOpen, Paperclip, Settings, Star } from "lucide-react";
import { Avatar, cn } from "@/components/ui";
import type { Email } from "@/data/emails";
import { EmptyArt } from "./EmptyArt";

const ROW_ACTION =
  "flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-appBg hover:text-textPrimary";

export function EmailRow({
  email,
  selected,
  checked,
  anyChecked,
  archived,
  onOpen,
  onCheck,
  onArchive,
  onToggleRead,
  onToggleStar,
}: {
  email: Email;
  selected: boolean;
  checked: boolean;
  anyChecked: boolean;
  archived: boolean;
  onOpen: () => void;
  onCheck: (v: boolean) => void;
  onArchive: () => void;
  onToggleRead: () => void;
  onToggleStar: () => void;
}) {
  const unread = !!email.unread;
  const strong = unread ? "font-medium text-textPrimary" : "text-textSecondary";
  return (
    <div className="group/row relative" data-flip-id={email.id}>
      <div
        role="button"
        tabIndex={0}
        aria-current={selected || undefined}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
        className={cn(
          "crm-focus flex w-full cursor-pointer items-start gap-3 border-b border-borderDark px-4 py-3 text-left transition-colors",
          selected ? "bg-panelBg" : checked ? "bg-panelBg/70" : "hover:bg-panelBg/60",
        )}
      >
        <span className="relative mt-0.5 size-8 shrink-0">
          <span
            className={cn(
              "absolute inset-0 transition-opacity",
              anyChecked ? "opacity-0" : "group-focus-within/row:opacity-0 group-hover/row:opacity-0",
            )}
          >
            <Avatar n={email.avatar} size={32} className="block" />
          </span>
          <span
            className={cn(
              "absolute inset-0 flex items-center justify-center transition-opacity",
              anyChecked ? "opacity-100" : "opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100",
            )}
          >
            <input
              type="checkbox"
              className="crm-check"
              aria-label={`Select “${email.subject}”`}
              checked={checked}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onCheck(e.target.checked)}
            />
          </span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span className={cn("truncate text-label leading-5", strong)}>{email.listName}</span>
            {email.count ? <span className="shrink-0 text-caption text-textMuted tabular-nums">{email.count}</span> : null}
            {email.starred && <Star aria-label="Starred" className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />}
            <span className="ml-auto shrink-0 text-caption text-textMuted tabular-nums transition-opacity group-focus-within/row:opacity-0 group-hover/row:opacity-0">
              {email.time}
            </span>
          </span>
          <span className={cn("truncate text-label leading-5", strong)}>{email.subject}</span>
          <span className="flex min-w-0 items-center gap-2">
            <span className="line-clamp-1 min-w-0 flex-1 text-caption leading-4.5 text-textMuted">{email.preview}</span>
            {email.attachment && <Paperclip aria-label="Has attachments" className="size-3.5 shrink-0 text-textMuted" />}
            {unread && <span aria-label="Unread" className="size-2 shrink-0 rounded-full bg-highlight" />}
          </span>
          {email.companyChip && (
            <span className="mt-1 flex min-w-0 gap-1.5">
              <span className="flex h-5 min-w-0 items-center gap-1.5 rounded-full border border-borderDark bg-appBg pr-2 pl-1 text-caption text-textSecondary">
                <span className={`size-3.5 shrink-0 rounded-[4px] mesh-g${email.companyChip.mesh}`} />
                <span className="truncate">{email.companyChip.name}</span>
              </span>
            </span>
          )}
        </span>
      </div>
      {email.folder !== "drafts" && (
        <div className="pointer-events-none absolute top-2 right-3 flex items-center gap-0.5 rounded-lg border border-borderDark bg-card p-0.5 opacity-0 shadow-sm transition-opacity group-focus-within/row:pointer-events-auto group-focus-within/row:opacity-100 group-hover/row:pointer-events-auto group-hover/row:opacity-100">
          <button type="button" title={archived ? "Move to Inbox" : "Archive"} aria-label={archived ? "Move to Inbox" : "Archive"} onClick={onArchive} className={ROW_ACTION}>
            {archived ? <Mail className="size-4" /> : <Archive className="size-4" />}
          </button>
          <button type="button" title={unread ? "Mark as read" : "Mark as unread"} aria-label={unread ? "Mark as read" : "Mark as unread"} onClick={onToggleRead} className={ROW_ACTION}>
            {unread ? <MailOpen className="size-4" /> : <Mail className="size-4" />}
          </button>
          <button
            type="button"
            title={email.starred ? "Remove star" : "Star"}
            aria-label={email.starred ? "Remove star" : "Star"}
            aria-pressed={!!email.starred}
            onClick={onToggleStar}
            className={ROW_ACTION}
          >
            <Star className={cn("size-4", email.starred && "fill-amber-400 text-amber-400")} />
          </button>
        </div>
      )}
    </div>
  );
}

export function GroupHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky top-0 z-10 flex items-center gap-2 bg-appBg/95 px-4 pt-3 pb-1.5 backdrop-blur-sm">
      <span className="text-tiny font-medium tracking-[0.04em] text-textMuted uppercase">{children}</span>
    </div>
  );
}

export function AccountFooter() {
  return (
    <a href="/settings/email" className="flex shrink-0 items-center gap-2.5 border-t border-borderDark px-4 py-2.5 transition-colors hover:bg-panelBg">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-chip border border-borderDark bg-white p-[3px] text-micro leading-none font-semibold text-[#4285f4] dark:bg-card">
          G
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label text-textPrimary">jane@locally.inc</span>
        <span className="flex items-center gap-1 text-caption text-textMuted">
          <span className="size-1.5 rounded-full bg-green-500" />
          Gmail · synced
        </span>
      </span>
      <Settings className="size-3.5 shrink-0 text-textMuted" />
    </a>
  );
}

export function NoMatch({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
      <EmptyArt badge="0 results" />
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">No emails match</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Try a name, a company, a word from the email or fewer filters.</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onClear}
          className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
        >
          Clear search and filters
        </button>
      </div>
    </div>
  );
}
