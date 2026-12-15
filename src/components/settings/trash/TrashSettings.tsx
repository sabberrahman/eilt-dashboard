"use client";

// Settings · Trash: how long deleted things are kept, and the things waiting to go.
import { useState } from "react";
import { Blocks, Building2, CircleCheck, Ellipsis, FileText, RotateCcw, SquareCheck, SquareText, Trash2, type LucideIcon } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Button, cn } from "@/components/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Select, toast } from "@/components/overlay";
import { EmptyState } from "@/components/contracts/Empty";
import { KIND_LABEL, RETENTION, TRASH, type TrashKind } from "@/data/settings-a-trash";

const KIND_ICON: Record<TrashKind, LucideIcon> = {
  task: SquareCheck,
  contract: FileText,
  note: SquareText,
  workflow: Blocks,
  customer: Building2,
};

const done = (message: string) => toast({ icon: <CircleCheck />, message });

const BAR = "block shrink-0 rounded-full bg-kbdBg dark:bg-white/12";
const BAR_SOFT = "block shrink-0 rounded-full bg-panelBg dark:bg-white/6";

/** One small record card in the empty picture. */
function Sheet({ mesh, front, className }: { mesh: number; front?: boolean; className: string }) {
  return (
    <div className={cn("absolute flex h-[112px] w-[92px] flex-col gap-2 rounded-xl border border-borderDark bg-card p-2.5", className)}>
      <span className={cn("shrink-0 rounded-md", `mesh-g${mesh}`)} style={{ width: 18, height: 18 }} />
      <span className={BAR} style={{ width: front ? "80%" : "40%", height: 6 }} />
      {front && <span className={BAR_SOFT} style={{ width: "55%", height: 5 }} />}
      <span className="mt-auto flex items-center justify-between">
        <span className={BAR_SOFT} style={{ width: "40%", height: 5 }} />
        <span className="size-2.5 rounded-[3px] border border-borderDark" />
      </span>
    </div>
  );
}

function EmptyArt() {
  return (
    <div className="relative h-[140px] w-[270px]">
      <Sheet mesh={5} className="top-4 left-[34px] rotate-[-8deg] opacity-70" />
      <Sheet mesh={2} className="top-4 left-[144px] rotate-[8deg] opacity-70" />
      <Sheet mesh={1} front className="top-0 left-[89px] shadow-xl" />
    </div>
  );
}

export function TrashSettings() {
  const [retention, setRetention] = useState("30");
  const [items, setItems] = useState(TRASH);
  const [confirming, setConfirming] = useState(false);

  const remove = (id: string) => setItems((list) => list.filter((i) => i.id !== id));

  return (
    <SettingsScreen title="Trash" intro="Deleted customers, contracts, tasks, notes and workflows wait here before they're gone for good.">
      <SettingsSection title="Settings">
        <SettingRow id="retention" title="Delete items forever after">
          <Select
            aria-label="Retention"
            value={retention}
            onValueChange={(v) => {
              setRetention(v);
              done(`Items are kept for ${v} days`);
            }}
            options={RETENTION}
            className="sm:w-[220px]"
          />
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        title={`In trash · ${items.length}`}
        action={
          items.length > 0 &&
          (confirming ? (
            <span className="flex items-center gap-2">
              <span className="text-label text-textMuted">Delete all {items.length} forever?</span>
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setConfirming(false);
                  done("Trash emptied");
                }}
                className="h-control-lg rounded-md bg-red-600 px-3 text-label font-medium text-white"
              >
                Empty trash
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="h-control-lg rounded-md px-2.5 text-label text-textSecondary hover:bg-panelBg">
                Cancel
              </button>
            </span>
          ) : (
            <Button variant="secondary" size="lg" onClick={() => setConfirming(true)}>
              Empty trash
            </Button>
          ))
        }
      >
        {items.length === 0 ? (
          <div className="py-6">
            <EmptyState art={<EmptyArt />} tag="Empty" title="Trash is empty" text="Things you delete show up here so you can bring them back." />
          </div>
        ) : (
          items.map((item) => {
            const Icon = KIND_ICON[item.kind];
            const kind = KIND_LABEL[item.kind];
            return (
              <SettingRow
                key={item.id}
                layout="inline"
                lead={
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg text-textSecondary [&_svg]:size-4">
                    <Icon />
                  </span>
                }
                title={item.title}
                description={`${kind} · deleted by ${item.deletedBy} on ${item.deletedOn} · ${item.daysLeft} days left`}
              >
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    remove(item.id);
                    done(`${kind} restored`);
                  }}
                >
                  <RotateCcw className="size-3.5 text-textMuted" />
                  Restore
                </Button>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <button type="button" aria-label={`More for ${item.title}`} className="flex size-control-lg items-center justify-center rounded-md hover:bg-panelBg">
                      <Ellipsis className="size-4 text-textMuted" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem
                      destructive
                      icon={<Trash2 />}
                      onSelect={() => {
                        remove(item.id);
                        done("Deleted forever");
                      }}
                    >
                      Delete forever
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SettingRow>
            );
          })
        )}
      </SettingsSection>
    </SettingsScreen>
  );
}
