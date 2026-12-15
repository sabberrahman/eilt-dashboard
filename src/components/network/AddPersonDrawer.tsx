"use client";

// "Add person" drawer: company picker, name, email, job title, phone.
import { useState } from "react";
import { ChevronDown, UserPlus } from "lucide-react";
import { Drawer, MenuButton, Popover, PopoverContent, PopoverTrigger, toast } from "@/components/overlay";
import { cn } from "@/components/ui/cn";

const LABEL = "text-tiny font-medium tracking-[0.04em] text-textMuted uppercase";
const INPUT =
  "h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted dark:[color-scheme:dark]";

export type CompanyOption = { name: string; mesh: number | null };

export function AddPersonDrawer({ open, onOpenChange, companies }: { open: boolean; onOpenChange: (o: boolean) => void; companies: CompanyOption[] }) {
  const [company, setCompany] = useState<CompanyOption | null>(null);
  const [name, setName] = useState("");
  const close = () => {
    onOpenChange(false);
    setCompany(null);
    setName("");
  };
  return (
    <Drawer open={open} onOpenChange={(o) => (o ? onOpenChange(o) : close())} label="Add person" title="Add person" icon={<UserPlus />} width={420}>
      <form
        aria-label="New person"
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          toast({ icon: <UserPlus />, message: `Added ${name.trim()}` });
          close();
        }}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
          <div className="flex flex-col gap-2">
            <span className={LABEL}>Company</span>
            <Popover>
              <PopoverTrigger asChild>
                <button type="button" className="flex items-center gap-2 text-left data-[state=open]:border-textMuted">
                  {company ? (
                    <span className="flex min-w-0 flex-1 items-center gap-2 text-textPrimary">
                      <span className={cn("size-4 shrink-0 rounded-chip", company.mesh ? `mesh-g${company.mesh}` : "bg-panelBg")} />
                      <span className="truncate">{company.name}</span>
                    </span>
                  ) : (
                    <span className="min-w-0 flex-1 truncate text-textMuted">Choose a customer</span>
                  )}
                  <ChevronDown className="size-4 shrink-0 text-textMuted" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="max-h-72 w-72 overflow-y-auto">
                {companies.map((c) => (
                  <MenuButton
                    key={c.name}
                    selected={company?.name === c.name}
                    icon={<span className={cn("size-4 shrink-0 rounded-chip", c.mesh ? `mesh-g${c.mesh}` : "bg-panelBg")} />}
                    onClick={() => setCompany(c)}
                  >
                    {c.name}
                  </MenuButton>
                ))}
              </PopoverContent>
            </Popover>
            <p className="text-caption text-textMuted">They’re added as a contact at this customer.</p>
          </div>
          <label className="flex flex-col gap-2">
            <span className={LABEL}>Name</span>
            <input type="text" placeholder="e.g. Amara Whitfield" value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
          </label>
          <label className="flex flex-col gap-2">
            <span className={LABEL}>Email</span>
            <input type="email" placeholder="name@company.com" className={INPUT} />
          </label>
          <label className="flex flex-col gap-2">
            <span className={LABEL}>Job title</span>
            <input type="text" placeholder="e.g. Head of Operations" className={INPUT} />
          </label>
          <label className="flex flex-col gap-2">
            <span className={LABEL}>Phone</span>
            <input type="tel" placeholder="+1 (555) 010-0100" className={INPUT} />
          </label>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-borderDark px-4 py-3">
          <button type="button" onClick={close} className="h-button rounded-md px-3 text-label text-textSecondary transition-colors hover:bg-panelBg">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!company || !name.trim()}
            className="flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
          >
            Add person
          </button>
        </div>
      </form>
    </Drawer>
  );
}
