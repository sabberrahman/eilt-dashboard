# Overlays

Every floating surface in the app, built on Radix (`radix-ui`) and matched to the reference: same classes, sizes, shadows, offsets and enter/exit motion. Import from the barrel:

```tsx
import { Popover, PopoverTrigger, PopoverContent, MenuButton, DropdownMenu, Tooltip, toast } from "@/components/overlay";
```

Try every variant at **/system/overlays**.

AppShell already mounts `TooltipProvider`, `Toaster`, the command palette and the drawer host, so pages only render the pieces.

## Motion (all of them)

Open: fade from 0, zoom from 95%, slide 8px away from the trigger, 0.2s `ease-smooth`. Close: fade and zoom to 95%, 0.15s. Dialogs and the palette zoom from 98% instead (0.3s and 0.2s). The `animate-in`, `fade-in-0`, `zoom-in-95`, `slide-in-from-top-2`… utilities are defined in `styles/theme.css`.

## Popover

```tsx
<Popover>
  <PopoverTrigger asChild><button>Share</button></PopoverTrigger>
  <PopoverContent align="end" className="w-80">…</PopoverContent>
</Popover>
```

Menus are non-modal by default (`modal={false}`), as in the reference. `side` defaults to bottom, `sideOffset` to 6 (header). Use 4 for sidebar menus and 8 for composer menus. Width comes from `className` (`w-56`, `w-64`, `w-72`, `w-80`). `flush` removes the 6px padding (search lists). `asSheet` docks it to the bottom on phones.

Inside a popover, menu rows are `MenuButton` (`icon`, `shortcut`, `description`, `selected`, `destructive`, `closeOnSelect`), plus `MenuLabel` (uppercase; `plain` for "Export as:") and `MenuSeparator`. A selected popover row turns its label primary and shows a check.

## DropdownMenu

```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild><button aria-label="More options">…</button></DropdownMenuTrigger>
  <DropdownMenuContent align="end" className="w-56">
    <DropdownMenuLabel>Queues</DropdownMenuLabel>
    <DropdownMenuItem icon={<FolderInput />} selected>Every queue</DropdownMenuItem>
    <DropdownMenuItem icon={<FolderInput />} shortcut="13">Support</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem icon={<Trash2 />} destructive>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

Rows are 32px; a `description` makes them 40px with the title in the primary colour. `selected` adds a check in the primary colour (label colour unchanged, as in the reference). The menu sits 6px from its trigger by default. Also: `DropdownMenuCheckboxItem` (stays open), `DropdownMenuRadioGroup` + `DropdownMenuRadioItem`, `DropdownMenuSub` + `DropdownMenuSubTrigger` + `DropdownMenuSubContent`. Links: `<DropdownMenuItem asChild><Link href>…</Link></DropdownMenuItem>` (put the icon inside the link). Arrow keys, typeahead, Home/End and Escape come from Radix.

## Tooltip

```tsx
<Tooltip content="Veronica Han" sub="Admin · Sales lead"><span>…</span></Tooltip>
<Tooltip content="Inbox" keys={["G", "I"]} side="right" sideOffset={10}><a>…</a></Tooltip>
```

Black pill, 12px text, 10px arrow, opens after about 150ms and instantly when moving between triggers. The child must forward a ref.

## Dialog

```tsx
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent size="sm">            {/* sm 480 (Themes) · md 640 · wizard 1100×700 */}
    <DialogHeader title="Themes" description="Changes apply straight away." />
    <DialogBody>…</DialogBody>
    <DialogFooter>…</DialogFooter>
  </DialogContent>
</Dialog>
```

`overlay="clear"` (default) leaves the page visible; `overlay="veil"` whitens it by 50% (the Add Agent wizard). The reference has no confirm dialogs: it confirms inline ("Delete all 5 forever? Empty trash / Cancel") or deletes at once with an Undo toast. Do the same.

## Drawer (right-hand panel)

```tsx
<Drawer open={open} onOpenChange={setOpen} label="New agent" icon={<Sparkles />} width={500} minWidth={420}
  footer={<DrawerFooter hint="Give your agent a name to create it"><button>Cancel</button><button>Create agent</button></DrawerFooter>}>
  <div className="flex flex-col gap-7 px-4 py-5">…</div>
</Drawer>
```

It mounts inside `<main>` (portal into `#app-main`), slides over the page in 0.3s and stays mounted while closed (inert). Drag its left edge to resize, double-click to reset. Escape closes it unless a menu is open. Reference widths: Help 420, New task 440, New agent 500, app details and chats 612. On phones it becomes a bottom sheet. `header={null}` lets you draw your own header; `DrawerHeader` and `DrawerFooter` are exported.

## Sheet

Full-height sheet over the whole app (the phone navigation): `<Sheet><SheetContent side="left" title="Navigation">…</SheetContent></Sheet>`.

## Toast

```tsx
toast({ icon: <Link2 />, message: "Link to view copied" });
toast({ icon: <Trash2 />, message: "Deleted “Table View”", action: { label: "Undo", icon: <Undo2 />, onClick: restore } });
```

Bottom right, stacked 8px apart, 3s (4.5s with an action), paused on hover, slides out to the right in 0.22s.

## Select

```tsx
<Select aria-label="Role" value={role} onValueChange={setRole}
  options={[{ value: "admin", label: "Admin" }, { value: "member", label: "Member" }]} />
```

The 36px settings box (`size="sm"`: 32px, label text). The list opens item-aligned (the chosen row sits over the box), like the reference. Lower level: `SelectRoot`, `SelectBox`, `SelectContent`, `SelectItem`. Long lists get the reference's chevron scroll buttons at the top and bottom.

## CheckList (search + multi-pick)

```tsx
<CheckList trigger={<button>Filter by Customer</button>} placeholder="Search customers"
  options={[{ value: "aegean", label: "Aegean Technologies", icon: <span className="size-4 rounded mesh-g4" />, meta: 2 }]}
  value={picked} onValueChange={setPicked} />
```

## CommandPalette

Opened by ⌘K / Ctrl K from anywhere (AppShell). Sample rows live in `src/data/command-palette.ts`.

## ContextMenu, HoverCard

Not used on the reference; provided with the same surfaces in case a page needs one.

## Class constants

`classes.ts` exports the raw strings (`POPOVER_CONTENT`, `MENU_CONTENT`, `menuItemClass()`, `MENU_LABEL`, `MENU_SEPARATOR`, `MENU_SHORTCUT`, `KBD`, `TOOLTIP_CONTENT`) for anything custom.

## Stacking

Menus, selects, popovers, tooltips, drawers and sheets sit at z-50, the command palette at 80/81 and dialogs at 90/91. Anything that floats out of a dialog, drawer or sheet rises to z-[100] by itself (`RaisedLayer` context, which crosses portals), so no inline zIndex is needed. Opened from inside a dialog, ⌘K rises to 100/101. A custom container can wrap its content in `<RaisedLayer>` to get the same.
