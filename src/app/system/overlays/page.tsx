"use client";

import {
  Blocks, ChevronDown, CircleArrowDown, Copy, Ellipsis, FolderInput, Globe, Link2, LogOut, PenLine, Plus, Settings, Settings2,
  Sparkles, Trash2, Undo2, Users, FileText, Code, TextAlignStart, Filter,
} from "lucide-react";
import { useState } from "react";
import { TopBar } from "@/components/shell/TopBar";
import { useShell } from "@/components/shell/ShellContext";
import { AgentMark } from "@/components/marks/AgentMark";
import { avatarBg } from "@/components/ui/avatar";
import {
  CheckList, ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuTrigger,
  Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, Drawer, DrawerFooter, DropdownMenu, DropdownMenuCheckboxItem,
  DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, HoverCard, HoverCardContent, HoverCardTrigger,
  MenuButton, MenuLabel, MenuSeparator, Popover, PopoverContent, PopoverTrigger, Select, Sheet, SheetContent, SheetTrigger, toast, Tooltip,
} from "@/components/overlay";

const BTN =
  "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg";

function Section({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-b border-borderDark pb-8">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-title leading-7 font-medium text-textPrimary">{title}</h2>
        <p className="text-label text-textMuted">{note}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  );
}

const CUSTOMERS = [
  ["Aegean Technologies", 4, 2], ["Alpine Secure", 5, 3], ["Andes Fintech", 5, 2], ["Apex Dynamics", 5, 5], ["Archipelago Labs", 6, 3],
  ["Atlas Commerce", 1, 3], ["Atomium Software", 1, 10], ["Aurora Networks", 4, 4], ["Bosphorus Systems", 3, 2], ["ByteWave Technologies", 4, 5],
] as const;

export default function OverlaysPage() {
  const { setPaletteOpen, setThemesOpen } = useShell();
  const [dialog, setDialog] = useState(false);
  const [wizard, setWizard] = useState(false);
  const [stacked, setStacked] = useState(false);
  const [drawer, setDrawer] = useState<number | null>(null);
  const [cols, setCols] = useState({ owner: true, tags: true, founded: false });
  const [sort, setSort] = useState("default");
  const [role, setRole] = useState("admin");
  const [picked, setPicked] = useState<string[]>(["Alpine Secure"]);
  const [ws, setWs] = useState("Locally inc.");

  return (
    <>
      <TopBar icon={<Blocks className="size-4 shrink-0 text-textMuted" />} trail={["Design system"]} title="Overlays" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-[960px] flex-col gap-8 px-6 py-8">
          <div className="flex flex-col gap-1">
            <h1 className="text-heading leading-8 font-medium text-textPrimary">Overlays</h1>
            <p className="text-label text-textMuted">Every floating surface, live. Import from @/components/overlay; usage in its README.</p>
          </div>

          <Section title="Popover" note="Header popovers sit 6px below the trigger; sidebar menus 4px; composer menus 8px. Rows are MenuButton.">
            <Popover>
              <PopoverTrigger className={BTN}>
                <span className="size-4 rounded" style={avatarBg(1)} />
                {ws}
                <ChevronDown className="size-3.5 text-textMuted" />
              </PopoverTrigger>
              <PopoverContent align="start" sideOffset={4} className="w-(--sidebar-menu-w) min-w-56">
                <MenuLabel>Switch workspace</MenuLabel>
                {([["Locally inc.", 1], ["Horizon Sol.", 4], ["Innovative Tech", 9], ["Pinnacle", 13], ["Frontier Corp.", 20]] as const).map(([n, a]) => (
                  <MenuButton key={n} selected={ws === n} onClick={() => setWs(n)} icon={<span className="size-4 rounded" style={avatarBg(a)} />}>
                    {n}
                  </MenuButton>
                ))}
                <MenuSeparator />
                <MenuButton icon={<Plus />}>New Workspace</MenuButton>
                <MenuButton icon={<Settings />}>Workspace settings</MenuButton>
                <MenuButton icon={<LogOut />}>Sign Out</MenuButton>
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger className={BTN}>Account (two-line, destructive)</PopoverTrigger>
              <PopoverContent side="bottom" align="start" className="w-64">
                <MenuLabel>Switch account</MenuLabel>
                <MenuButton selected description="jane@locally.inc" icon={<span className="size-7 shrink-0 rounded-full" style={avatarBg(3)} />}>
                  Jane Moore
                </MenuButton>
                <MenuButton description="Acme Studio · jane@acme-studio.com" icon={<span className="size-7 shrink-0 rounded-full" style={avatarBg(5)} />}>
                  Jane Moore
                </MenuButton>
                <MenuButton description="Northwind · john@northwind.co" icon={<span className="size-7 shrink-0 rounded-full" style={avatarBg(19)} />}>
                  John Harry
                </MenuButton>
                <MenuSeparator />
                <MenuButton icon={<Plus />}>Add New Account</MenuButton>
                <MenuButton icon={<LogOut />} destructive>
                  Log Out
                </MenuButton>
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger className={BTN}>Share</PopoverTrigger>
              <PopoverContent align="end" className="flex w-80 max-w-[calc(100vw-16px)] flex-col items-stretch gap-0.5">
                <MenuLabel plain>Share as link:</MenuLabel>
                <MenuButton selected description="Only people you invite can open it" icon={<Users />} closeOnSelect={false}>
                  Specific people
                </MenuButton>
                <MenuButton description="Public, no sign-in needed" icon={<Globe />} closeOnSelect={false}>
                  Anyone with the link
                </MenuButton>
                <MenuSeparator />
                <MenuLabel plain>Export as:</MenuLabel>
                <MenuButton icon={<FileText />} shortcut=".pdf">PDF</MenuButton>
                <MenuButton icon={<Code />} shortcut=".html">HTML</MenuButton>
                <MenuButton icon={<TextAlignStart />} shortcut=".md">Markdown</MenuButton>
              </PopoverContent>
            </Popover>
          </Section>

          <Section title="Dropdown menu" note="Radix menu: arrow keys, typeahead, Escape. Selected rows get a muted check; destructive rows are red.">
            <DropdownMenu>
              <DropdownMenuTrigger className={BTN}>
                Queue <ChevronDown className="size-3.5 text-textMuted" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Queues</DropdownMenuLabel>
                <DropdownMenuItem icon={<FolderInput />} selected>Every queue</DropdownMenuItem>
                <DropdownMenuItem icon={<FolderInput />} shortcut="13">Support</DropdownMenuItem>
                <DropdownMenuItem icon={<FolderInput />} shortcut="13">Billing</DropdownMenuItem>
                <DropdownMenuItem icon={<FolderInput />} shortcut="14">Technical</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem icon={<Settings2 />}>Edit queues</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger className={BTN}>Table View</DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuItem icon={<PenLine />}>Rename</DropdownMenuItem>
                <DropdownMenuItem icon={<Link2 />} onSelect={() => toast({ icon: <Link2 />, message: "Link to view copied" })}>
                  Copy link to view
                </DropdownMenuItem>
                <DropdownMenuItem icon={<Settings2 />}>Edit view</DropdownMenuItem>
                <DropdownMenuItem icon={<Copy />}>Duplicate</DropdownMenuItem>
                <DropdownMenuItem icon={<CircleArrowDown />}>Export</DropdownMenuItem>
                <DropdownMenuItem
                  icon={<Trash2 />}
                  destructive
                  onSelect={() => toast({ icon: <Trash2 />, message: "Deleted “Table View”", action: { label: "Undo", icon: <Undo2 />, onClick: () => {} } })}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger className={BTN}>Quick chat with</DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Quick chat with</DropdownMenuLabel>
                {([["Rune", "CRM assistant"], ["Aether", "Research & market intel"], ["Syntax", "Data & reporting"]] as const).map(([a, r]) => (
                  <DropdownMenuItem key={a} icon={<AgentMark agent={a} className="size-5 shrink-0" />} description={r}>
                    {a}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger className={BTN}>Checkbox, radio, submenu</DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Columns</DropdownMenuLabel>
                <DropdownMenuCheckboxItem checked={cols.owner} onCheckedChange={(v) => setCols({ ...cols, owner: !!v })}>Owner</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={cols.tags} onCheckedChange={(v) => setCols({ ...cols, tags: !!v })}>Tags</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={cols.founded} onCheckedChange={(v) => setCols({ ...cols, founded: !!v })}>Founded</DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                  <DropdownMenuRadioItem value="default">Default order</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="az">A → Z</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="za">Z → A</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger icon={<Filter />}>Filter</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem icon={<span className="size-2 rounded-full bg-red-500" />}>Urgent</DropdownMenuItem>
                    <DropdownMenuItem icon={<span className="size-2 rounded-full bg-orange-500" />}>High</DropdownMenuItem>
                    <DropdownMenuItem icon={<span className="size-2 rounded-full bg-blue-500" />}>Normal</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem icon={<Settings />} shortcut="⌘K">Keyboard shortcuts</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </Section>

          <Section title="Tooltip" note="Black pill with arrow; opens after ~150ms, instantly between triggers.">
            <Tooltip content="Veronica Han" sub="Admin · Sales lead">
              <span className="size-4.5 rounded-full border-[1.5px] border-appBg" style={avatarBg(8)} />
            </Tooltip>
            <Tooltip content="Inbox" keys={["G", "I"]} side="right" sideOffset={10}>
              <button type="button" className={BTN}>Collapsed row</button>
            </Tooltip>
            <Tooltip content="Add to favorites">
              <button type="button" className={BTN}>Plain</button>
            </Tooltip>
          </Section>

          <Section title="Dialog" note="Centred, 16px radius, zoom from 98% over 0.3s. Clear backdrop (Themes) or 50% white veil (wizard).">
            <button type="button" className={BTN} onClick={() => setThemesOpen(true)}>Themes (live)</button>
            <button type="button" className={BTN} onClick={() => setDialog(true)}>Small dialog</button>
            <button type="button" className={BTN} onClick={() => setWizard(true)}>Wizard size, veil</button>
            <button type="button" className={BTN} onClick={() => setStacked(true)}>Dialog with a select</button>
            {/* Floating content opened from inside a dialog, drawer or sheet rises to z-[100] by itself. */}
            <Dialog open={stacked} onOpenChange={setStacked}>
              <DialogContent>
                <DialogHeader title="Change role" description="Menus, selects and tooltips opened in here sit above the dialog." />
                <DialogBody>
                  <div className="flex flex-row flex-wrap items-center gap-2">
                    <Select
                      aria-label="Role"
                      value={role}
                      onValueChange={setRole}
                      className="sm:w-[140px]"
                      options={[
                        { value: "admin", label: "Admin" },
                        { value: "member", label: "Member" },
                        { value: "guest", label: "Guest" },
                      ]}
                    />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button type="button" className={BTN}>Sort</button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56">
                        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                          <DropdownMenuRadioItem value="default">Default order</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="az">A → Z</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="za">Z → A</DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Tooltip content="Tooltip above the dialog">
                      <button type="button" className={BTN}>Hover me</button>
                    </Tooltip>
                  </div>
                </DialogBody>
                <DialogFooter>
                  <button type="button" onClick={() => setStacked(false)} className="h-button rounded-md px-2 text-label text-textSecondary hover:bg-panelBg">Cancel</button>
                  <button type="button" onClick={() => setStacked(false)} className="flex h-button items-center rounded-md bg-brand px-3 text-label font-medium text-brandFg shadow-xs hover:opacity-90">Save</button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={dialog} onOpenChange={setDialog}>
              <DialogContent>
                <DialogHeader title="Rename view" description="Shown in the view switcher." />
                <DialogBody>
                  <input defaultValue="Table View" className="h-control-lg w-full rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary outline-none focus:border-textMuted" />
                </DialogBody>
                <DialogFooter>
                  <button type="button" onClick={() => setDialog(false)} className="h-button rounded-md px-2 text-label text-textSecondary hover:bg-panelBg">Cancel</button>
                  <button type="button" onClick={() => setDialog(false)} className="flex h-button items-center rounded-md bg-brand px-3 text-label font-medium text-brandFg shadow-xs hover:opacity-90">Save</button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={wizard} onOpenChange={setWizard}>
              <DialogContent size="wizard" overlay="veil">
                <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block" />
                <div className="flex min-h-0 flex-col">
                  <DialogHeader title="Create your agent" description="Give it a name, a job and a colour. You can change them later." />
                </div>
              </DialogContent>
            </Dialog>
          </Section>

          <Section title="Drawer" note="Slides over the main panel; drag the left edge to resize, double-click to reset; Escape closes. Bottom sheet on phones.">
            {[420, 440, 500, 612].map((w) => (
              <button key={w} type="button" className={BTN} onClick={() => setDrawer(w)}>
                {w}px
              </button>
            ))}
            <Drawer
              open={drawer !== null}
              onOpenChange={(o) => !o && setDrawer(null)}
              label="New agent"
              icon={<Sparkles />}
              width={drawer ?? 500}
              minWidth={(drawer ?? 500) - 60}
              footer={
                <DrawerFooter hint="Give your agent a name to create it">
                  <button type="button" onClick={() => setDrawer(null)} className="h-control rounded-md px-2.5 text-label text-textSecondary transition-colors hover:bg-panelBg">
                    Cancel
                  </button>
                  <button type="button" disabled className="flex h-control items-center rounded-md bg-brand px-3 text-label font-medium text-brandFg shadow-xs disabled:opacity-40">
                    Create agent
                  </button>
                </DrawerFooter>
              }
            >
              <div className="flex flex-col gap-7 px-4 py-5 text-label text-textSecondary">Drawer body ({drawer}px).</div>
            </Drawer>
            <Sheet>
              <SheetTrigger className={BTN}>Sheet (left)</SheetTrigger>
              <SheetContent side="left" title="Navigation">
                <div className="p-4 text-label text-textSecondary">The phone navigation uses this sheet.</div>
              </SheetContent>
            </Sheet>
          </Section>

          <Section title="Toast" note="Bottom right; 3s, or 4.5s with an action; hover pauses.">
            <button type="button" className={BTN} onClick={() => toast({ icon: <Link2 />, message: "Link to view copied" })}>Plain</button>
            <button
              type="button"
              className={BTN}
              onClick={() => toast({ icon: <Trash2 />, message: "Deleted “Table View”", action: { label: "Undo", icon: <Undo2 />, onClick: () => toast("Restored") } })}
            >
              With Undo
            </button>
          </Section>

          <Section title="Select and search lists" note="Select opens item-aligned; CheckList is the search + tick popover from the filters.">
            <Select
              aria-label="Role"
              value={role}
              onValueChange={setRole}
              className="sm:w-[140px]"
              options={[
                { value: "admin", label: "Admin" },
                { value: "member", label: "Member" },
                { value: "guest", label: "Guest" },
              ]}
            />
            <CheckList
              trigger={<button type="button" className={BTN}>Filter by Customer</button>}
              placeholder="Search customers"
              value={picked}
              onValueChange={setPicked}
              options={CUSTOMERS.map(([n, m, c]) => ({ value: n, label: n, icon: <span className={`size-4 shrink-0 rounded mesh-g${m}`} />, meta: c }))}
            />
          </Section>

          <Section title="Command palette" note="⌘K / Ctrl K anywhere; / for the guide.">
            <button type="button" className={BTN} onClick={() => setPaletteOpen(true)}>Open palette</button>
          </Section>

          <Section title="Context menu and hover card" note="Not used on the reference; same surfaces if a page needs them.">
            <ContextMenu>
              <ContextMenuTrigger className="flex h-20 w-64 items-center justify-center rounded-lg border border-dashed border-borderDark text-label text-textMuted">
                Right-click here
              </ContextMenuTrigger>
              <ContextMenuContent className="w-56">
                <ContextMenuLabel>Row</ContextMenuLabel>
                <ContextMenuItem icon={<Link2 />}>Copy link</ContextMenuItem>
                <ContextMenuItem icon={<Copy />} shortcut="⌘D">Duplicate</ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem icon={<Trash2 />} destructive>Delete</ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
            <HoverCard openDelay={200}>
              <HoverCardTrigger className="text-label text-textPrimary underline decoration-borderDark underline-offset-4">Veronica Han</HoverCardTrigger>
              <HoverCardContent>
                <div className="flex items-center gap-2.5">
                  <span className="size-8 rounded-full" style={avatarBg(8)} />
                  <span className="flex flex-col">
                    <span className="text-label text-textPrimary">Veronica Han</span>
                    <span className="text-caption text-textMuted">Admin · Sales lead</span>
                  </span>
                </div>
              </HoverCardContent>
            </HoverCard>
            <span className="text-label text-textMuted">
              <Ellipsis className="inline size-4" />
            </span>
          </Section>
        </div>
      </div>
    </>
  );
}
