"use client";

// The "…" menu shared by a conversation row and the thread header.
import { Archive, BellOff, Bell, LifeBuoy, Link2, MailCheck, MailOpen } from "lucide-react";
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/overlay/DropdownMenu";

export type ThreadAction = "read" | "unread" | "link" | "mute" | "unmute" | "ticket" | "close";

export function ThreadMenuContent({
  unread,
  muted,
  onAction,
}: {
  unread: boolean;
  muted: boolean;
  onAction: (a: ThreadAction) => void;
}) {
  return (
    <DropdownMenuContent align="end" sideOffset={6} className="w-52">
      {unread ? (
        <DropdownMenuItem icon={<MailCheck />} onSelect={() => onAction("read")}>
          Mark as read
        </DropdownMenuItem>
      ) : (
        <DropdownMenuItem icon={<MailOpen />} onSelect={() => onAction("unread")}>
          Mark as unread
        </DropdownMenuItem>
      )}
      <DropdownMenuItem icon={<Link2 />} onSelect={() => onAction("link")}>
        Copy link
      </DropdownMenuItem>
      {muted ? (
        <DropdownMenuItem icon={<Bell />} onSelect={() => onAction("unmute")}>
          Unmute
        </DropdownMenuItem>
      ) : (
        <DropdownMenuItem icon={<BellOff />} onSelect={() => onAction("mute")}>
          Mute
        </DropdownMenuItem>
      )}
      <DropdownMenuItem icon={<LifeBuoy />} onSelect={() => onAction("ticket")}>
        Create ticket
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem icon={<Archive />} onSelect={() => onAction("close")}>
        Close conversation
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
}
