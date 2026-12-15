# Shared fixes, collected from agent reports (for the integration and QA pass)

## Done
- `allowedDevOrigins` for 127.0.0.1, the border-color base rule, semantic colours, `--font-mono` (Design system)
- `font-optical-sizing: none` on body (Dashboard)
- `cn()` now uses tailwind-merge, taught the custom tokens; font-size no longer drops leading (Leads)

- Overlay stacking (RaisedLayer), DropdownMenu non-modal by default, offset 6, primary check; Select scroll buttons; `?prompt=` prefill; live sidebar counts; TopBar centre layout; favicon (shell agent)
- msg-slide-up 14px and ai-appear with translate and scale, now matching their CSS (me)
- Agents chat flow checked side by side at 4.5 s and 18 s: thinking timeline, "3 tools used", answer, invoice rows, contact card and draft card all match

- Design-system follow-up (all in `components/ui` and `styles/components.css`, additive): `.mv-forward`/`.mv-back` with `mv-from-right`/`mv-from-left`, `ai-develop`, `ai-shine`, `nw-sign`, `nw-stamp`, `nw-sink`, `.field-menu-btn`, `.col-drag-ghost`, `.col-drop-indicator`, `body.is-col-resizing`/`is-col-dragging`; `font-hand` utility + `HandFont`/`handFont` (Caveat); mesh-g1…g6 refitted to their tiles; DataTable sort / resize / row height / header menus / move / hide / Calculate figures / controlled selection; SelectionAction `done`, `confirm`, disabled icon, default title; SelectionBar Esc + title; FilterTabs `title` and `countClassName`; SelectTrigger `size="sm"` (32px). `nw-blink` and `nw-grow` were already in theme.css. Local copies in leads.css, quotes.css, messages.css, notes.css can switch to the shared ones.

- Inter font: measured the same strings at 14/400, 13/440, 32/440 and 12/400 on both sites; widths are identical to 0.01px, so there's no font-file mismatch (Quotes' worry)
- Memory rows now hand the title to the chat (me); exact replay with the row's summary answer has gone to the shell agent

- Agents home: Expand goes to /memory or /apps, and Search goes to /apps with the search box focused (sessionStorage flag read by PageSearch). Refresh is a no-op on theirs too (me)
- Table cells use tabular-nums, plus the wf-flow and wf-sweep keyframes (me, for Workflows)

## Open

### Overlay stacking (shell agent told)
- SelectContent is z-50 under Dialog's z-91, so selects inside dialogs hide behind them. Helpdesk uses an inline zIndex workaround; remove it once this is fixed.

### Overlays (shell agent was told)
- DropdownMenu: default sideOffset should be 6, not 4, and the selected checkmark should be textPrimary (Emails)
- SelectContent: scroll-up and scroll-down buttons (Emails)

### Shell
- TopBar right container: `shrink-0 xl:grow`, and the hairline `sm:block md:hidden xl:block` when a centre search is present (Whiteboards)
- `/favicon.ico` returns 404 (Whiteboards)
- Agents home reads `?prompt=` and prefills the composer (Finance; shell agent told)

### Cross-page wiring (integration pass)
- Sidebar Inbox and Messages counts should be live via `useUnreadCounts()` from `components/inbox/store` (shell told)
- DropdownMenu: `modal={false}` by default; all of theirs are non-modal (shell told)
- NewTaskDrawer prefill is DONE (`prefill` prop, `NewTaskPrefill`). Still to wire: Messages "Track a task" and "Add a task" should open it with `{ company: <thread company id> }`. Their example: Heritage Manufacturing, CT-1002, Tomorrow, Jane Moore
- Shared New-ticket wizard: Helpdesk has one in components/helpdesk; Inbox and Messages "Create ticket" should open it rather than linking to /helpdesk

### For shell agent (from the design-system follow-up)
- `layout.tsx`: make Caveat global. Add `import { handFont } from "@/components/ui/fonts";` and put `handFont` in the `fonts` array (`[inter, hedvig, …, literata, handFont]`), so `--font-hand-family` is set on `<html>`. Until then pages can wrap hand text in `<HandFont>` from `@/components/ui`.
- `overlay/Select.tsx` `SelectBox`: a 32px size for drawer forms, as on their New task drawer (Company, Linked to): `data-size="sm"` and `h-control-lg w-full min-w-0 rounded-md border-borderDark bg-appBg px-2.5 text-label text-textPrimary shadow-none` (placeholder `data-[placeholder]:text-textMuted`). `SelectTrigger size="sm"` in components/ui already matches it.
- `overlay/Select.tsx` `SelectBox` chevron is too dark: theirs is textMuted (rgb 113 113 122) at opacity .5 on every select (Settings › Profile, New task drawer). Ours has `opacity-50` but no colour, so it inherits textPrimary. Fix: `<ChevronDown className="size-4 text-textMuted opacity-50" />` (components/ui `SelectTrigger` already does this).

### Still to wire
- Sidebar Inbox count rises when a workflow run fails (Workflows)
- TopBar record prev/next arrows on detail pages (Workflows; check where theirs shows them)

### Tokens and CSS

### Design system
- A shared app-details drawer; Transactions has a local Stripe drawer, Apps may need one too (Finance)

### Not yet verified (for QA)
- Customers: kanban, gallery, folders, map and timeline views; the column menu; `/customers/23` and `/customers/43`; Add Company step 4
- Leads: column widths, two footer figures, kanban drag-over style, one Sort sub-text
- Whiteboards: WB-1006 and WB-1005 with the final code; Templates dialog focus ring on open
- Meetings: clicking an empty slot opens the wizard (theirs does nothing); three template bodies are our own wording
- Helpdesk: card/table view clicks, the tab hint tooltip, saved replies, internal note, TK-1100 and TK-1160 at rest were not re-shot after the hydration fix. New thread events show at the end with "now" (theirs: at the top, demo clock). The "Based on TK-…" chip next to Draft is missing. A new TK-1161 doesn't appear in the list.
- Messages: read timing approximate (scroll after 2s, read after 3.7s); the Note bubble, Ask AI send and "Draft with Rune" text are unconfirmed guesses
- Tasks and Notes: editor Full screen and Minimize are guessed; AI draft text is exact only for Aegean; Select has no scroll buttons (shared)
- Quotes and Contracts: created records (QT-1067, CT-1066) don't appear in the lists; check theirs. Requests: TopBar slots, DropdownMenuCheckboxItem with check on the left, 40px description rows (shell says done)
- App Library: HeaderButton has no active state (Memory link is local); Apps has its own table (DataTable lacks header menus and reorder)
- Documents and Workflows: our own wording in the publish and duplicate toasts, how many runs the 1h and 1w fast-forwards start, Rune always builds the overdue-invoice draft, "Run for real" behaviour guessed; menus up to 1px off

## From QA

### From QA: dashboard, emails, meetings, tasks, notes, whiteboards
- Global table numerals: their CSS has `td,th,[role=cell],[role=gridcell],[role=columnheader]{font-variant-numeric:tabular-nums}`; ours lacks it, so every crm-table cell (Notes, Leads, Customers…) sets text a hair wider (e.g. "Quarterly check-in" 114.5 vs 117.4px, previews truncate one letter later). One line in globals.css `@layer base`.
- Fixed in my folders: the remembered-view bug (Tasks, Notes, Dashboard restored with a ref, so StrictMode's second effect pass saved the default over the stored view; now a state flag like Documents).
- Correction: on theirs, clicking an empty Meetings slot DOES open the New meeting wizard (ours matches). Note templates are verified word for word.
- Notes "Write with AI" now writes from each customer's records (generated `data/notes-ai.ts`, generator in the QA scratchpad `gen/notes_ai.py`), checked against 8 of their drafts. Rebuild it if customers, contracts, invoices, messages or meetings data change.

### From QA: finance, apps, inbox, messages
- Update: Messages now passes `prefill` to the helpdesk wizard (customer, asker, channel Message, subject, last message). One gap left in helpdesk: theirs shows the asker and the quoted message in the preview card already on step 1 when prefilled; ours shows them only from step 2.
- Customers record (customers owner): theirs opens on a tab from the URL hash. Balances and Transactions rows go to `/customers/<id>#billing` (theirs lands on Billing), Messages "Share a document" goes to `#documents` (theirs lands on Documents). Our record ignores the hash and always opens Overview.
- Helpdesk `NewTicketDialog` needs an optional `prefill` prop, read each time it opens. Messages "Create ticket" (thread menu and row menu) now opens the wizard but can't prefill it. The reference opens it with: Customer = the thread's company (Heritage Manufacturing), Who's asking = the thread contact already selected (Veronica Han), the preview card showing "Veronica Han · Founder & CEO" and their last message as a quote ("Thursday at 2pm is perfect. Thanks!") with channel "Message"; step 2 has Subject = thread subject ("Quarterly check-in"), What they need = that last message, Channel = Message. Suggested shape: `prefill?: { customer: string; asker?: string; channel?: string; subject?: string; need?: string }` (names). Once it lands, pass it from `components/messages/MessagesView.tsx` (`setTicketOpen`).
- Lucide drift: our lucide-react 1.92 draws some icons differently from the reference's lucide. Checked every icon in every reference tree; these differ: calendar-clock, clipboard-copy, message-square-reply, send-horizontal, send, link, app-window, circle-question-mark (the TopBar Help icon), cloud-upload, file-clock, folder-input, mouse-pointer-2, smartphone. Either pin lucide-react to the reference's version or override per folder with `createLucideIcon(name, node)` using the reference's paths (finance and inbox now have `icons.ts` doing that; copy from there). The shell's Help (circle-question-mark), quick chat send-horizontal and link icons are shell-owned.

### From QA: leads, customers, quotes, contracts, network, helpdesk
- Done: `NewTicketDialog` takes `prefill?: { customer; asker?; channel?; subject?; need? }` (names), applied each time it opens. Messages still has to pass it from `MessagesView.tsx`.
- Font fallback for arrows: our Inter draws ↵ and → itself; theirs falls back to a system font. So the ⌘ ↵ kbd next to Send is 20px wide on ours and 16px on theirs, and "Open → Solved" in ticket threads has a bigger arrow. Probably their Inter is subset to latin only; subsetting ours the same way (or a `unicode-range` without U+2190–21FF) should match it. Shell or styles owner.
- Sidebar Inbox count: on theirs it drops 39 → 38 when TK-1160 is solved (Solve on the ticket page). Ours stays 39. Cross-page wiring (shell).
