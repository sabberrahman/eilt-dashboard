# Rebuilding the reference app: brief for every agent

We are rebuilding the UI of the live demo at https://demo.accordee.app, screen by screen, as a pixel-faithful local reference. A later pass rebrands it into our own product, Poneglyph. Everything here stays local: `app/` and `private/` are never committed.

## Where things are

- **Our app:** `/home/sabbir/Documents/github/tryponeglyph/app` (Next.js 16.4.6, React 19.3, Tailwind 4.3, TypeScript, lucide-react).
  - The dev server is **already running** at http://127.0.0.1:3200. Don't start another one, and don't stop it.
  - Type-check with `cd app && pnpm exec tsc --noEmit`.
- **Reference material** (all from the live demo), in `/home/sabbir/Documents/github/tryponeglyph/private/accordee/`:
  - `dom/NNN_<route>.txt`: the full rendered element tree of each page. Each line has the tag, `.classes` (their Tailwind utilities, the exact values), attributes, `@x,y WxH` box, and for text nodes `{font size/line-height weight colour letter-spacing}`. SVG children are printed raw, so lucide icon names show as `lucide-<name>`.
  - `shots/NNN_<route>.png`: a 1920×931 screenshot of each page in its first state.
  - `css/0ywuhptdzvrem.css`: their compiled stylesheet. **Read it only to look up values** (keyframes, custom classes such as `.chatbox-glow`, timings). Never copy the file.
  - `routes.json`: the crawl log.
- **Scripts:** playwright-core is installed in `/tmp/claude-1000/-home-sabbir-Documents-github-tryponeglyph/79472355-54e3-47fa-ad0d-42180c9a2d9b/scratchpad/pw/`. Run node scripts from that folder (Chrome is at `/usr/bin/google-chrome`). Useful scripts already there:
  - `node compare.mjs <route> <outPrefix>`: screenshots ours and theirs at 1920×931 with animations paused, writing `<outPrefix>-ours.png` and `<outPrefix>-theirs.png`. Diff them with PIL (`ImageChops.difference`, threshold 40) and look at zoomed crops side by side.
  - `node dom.mjs <outDir> <route...>`: dumps the element tree of any route into `<outDir>/dom/`.
  - Write your own scripts there to click, hover and open menus on **their** site and dump the element tree of that state. Menus, popovers, drawers, dialogs, tabs and hover states all count as part of the job.

## Rules

1. **Write fresh code.** Rebuild each screen as our own TSX by transcribing the utility classes and measured values from the element trees. Never download or paste their JavaScript, their CSS files, or their image files (avatars, app logos, mesh JPGs, the hero PNG).
   - Icons: lucide-react.
   - Agent marks: `@/components/marks/AgentMark` (`<AgentMark agent="Rune" />`, `conicFor(agent)`).
   - People and company avatars: `avatarBg(n)` from `@/components/ui/avatar` (the trees name them `avatar-NN`, so use that number).
   - Mesh blobs: CSS gradients.
   - Third-party app logos (Stripe, Slack and so on): a coloured tile with the first letter.
   - Images from their site: never.
2. **Sample data:** copy their sample text and numbers as they are; the rebrand replaces them later. The one exception: wherever their product name "Accordee" appears, write "Poneglyph". Put each page's sample data in its own file under `src/data/`.
3. **Tokens are already set** in `src/app/globals.css`, with the same names as theirs: `text-label`, `h-control`, `bg-panelBg`, `border-borderDark`, `font-medium` = 440, `ease-smooth`, `duration-(--motion-panel)`, `size-button`, `h-toolbar`, `3xl:` and so on. So their class strings work as written. Don't edit `globals.css`. If a token is missing, list it in your report.
4. **The shell exists:** `AppShell`, `Sidebar`, `TopBar` (props: `icon`, `trail`, `title`, `center`, `actions`; exports `QuickChat`, `People`, `Hairline`, `HeaderButton`, `MemoryShare`) and `PromoBanner` in `src/components/shell/`. A page renders its own `<TopBar …/>`, then its body inside `<div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">`. See `src/app/page.tsx` (the Agents home, already matched pixel for pixel) as the model to follow.
5. **Own only your files.** Each agent's brief lists the files and folders it owns. Never edit files you don't own. If you need a change in a shared file, describe it in your report.
6. **Shared building blocks:** after the design-system pass, use the primitives in `src/components/ui/` and the overlays in `src/components/overlay/` rather than re-creating them. If a primitive is missing, make it inside your own folder and say so in your report.
7. **Verify, don't guess.** For every screen, run `compare.mjs`, then diff, then fix, until the only differences left are the expected ones: our banner text, hero mark, letter tiles for app logos, gradient avatars instead of photos, and time-of-day text. Check hover and open states against their site too.
8. **No git.** Never run git add, commit or push.
9. **Report back** in under 200 words:
   - what you built, with routes and files
   - what still differs and why
   - any shared-file changes you need

## For page agents

- **What you own:** `app/src/app/<your routes>/**`, `app/src/components/<your area>/**` and `app/src/data/<your area>*.ts`. Nothing else.
- **Shared parts are being built at the same time:**
  - static primitives in `src/components/ui/` (barrel at `index.ts`)
  - overlays in `src/components/overlay/` (menus, popovers, tooltips, dialogs, drawers, toasts, command palette)

  Before you build anything shared, look there. If the part isn't there yet, build it inside your own folder and say so in your report. Re-check before you finish and switch to the shared part if it has landed.
- **Machine limits:** the laptop has 8 cores and 15 GB of RAM, and about 12 agents run at once.
  - Run one browser at a time.
  - Reuse one browser per script, and always close it.
  - Never leave headless Chrome running.
  - No video recording.
- **Cover the whole page, not just the first screen:**
  - Scroll every scroll container and screenshot each part.
  - Click every tab, filter, sort, segmented control, row (to reach detail pages or drawers), "New …" or "Add …" button, menu and hover state.
  - Dump the element tree of each state from their site and match it.
  - Detail routes such as `/leads/LD-1003` need a dynamic route (`[id]`) driven by your sample data.

## Overlays (top priority, added later)

Every popup, modal, sliding drawer, dropdown, select, date picker, tooltip, toast and context menu must come from `src/components/overlay/`. Read its `README.md` and `index.ts`. These must look and move exactly like theirs: the same open and close animation, offset, shadow and item height.

- If the overlay folder isn't ready when you need it, build the page content first and wire the overlays last.
- If you're still blocked, write a thin local stand-in with a `// TODO overlay` comment, then swap in the shared part before you finish.

For every overlay on your pages, compare the open state against their site.

## Fixes (added later)

- **Pages were not interactive on 127.0.0.1:3200** before 15:45. `allowedDevOrigins` is fixed now, so re-run any click or hover test you made before then.
- **Missing tokens are now in `globals.css`:** `* { border-color: var(--border) }`, `--font-mono`, and the semantic colours (`muted`, `accent`, `popover`, `secondary`, `input`, `ring`, and so on).
- **Text in the element trees has spaces between text nodes:** "3 M" is really "3M", and "25 %" is "25%". Check the real text in their screenshot.
- **The design system is done:** `src/components/ui/index.ts`, with a live page at `/system`.

## Machine limits are enforced now (added at 17:00)

The laptop nearly froze: load 46, swap in use, five type-checks running at once.

- **Browsers:** in every playwright script, set `executablePath` to `/tmp/claude-1000/-home-sabbir-Documents-github-tryponeglyph/79472355-54e3-47fa-ad0d-42180c9a2d9b/scratchpad/pw/chrome-gated`, never `/usr/bin/google-chrome`.
  - It allows 3 browsers at once and waits for a free slot.
  - Pass `timeout: 300000` to `launch()`.
  - Close the browser as soon as you're done.
- **Type-check:** `pnpm exec tsc --noEmit` now runs one at a time and queues behind the others.
  - Run it rarely: once in the middle and once at the end, not after every edit.
  - Prefer `pnpm exec tsc --noEmit 2>&1 | grep <your folder>`.
- **Don't** start dev servers, builds, or long loops.

## QA wave (added 17:45)

Each QA agent owns the page folders in its list. Their builders are finished, so you may edit those folders: app/<route>/**, components/<area>/** and data/<area>*.ts. Never edit components/shell/**, components/overlay/**, components/ui/**, styles/** or globals.css. Write needed shared changes into SHARED-TODO.md under a "From QA" heading instead.

Method, for every route and every interactive state (tabs, views, filters, menus, drawers, dialogs, wizard steps, hover, empty and search states, row detail pages):
1. Do the same action on their site and ours at 1920×931, with matching waits. Diff with compare.mjs or your own pair script, then look at zoomed side-by-side crops of every hotspot. Read the diff; don't trust the number alone.
2. Fix every real difference: spacing, size, colour, weight, text, order, icon, animation timing, missing states, behaviour.
3. Also check each top-level list page at 1366×768. Report anything broken there, and fix it if it's in your folders.
4. Expected differences (don't chase these): letter tiles or gradients instead of their logos, avatars and mesh images; "Poneglyph" instead of Accordee; the banner text; live clock and time-of-day text; random cursor positions.

Rules: browsers only via chrome-gated (launch timeout 300000), at most 1 browser of your own at a time, and tsc at most twice in total. Don't start dev servers; ours runs on 127.0.0.1:3200. No git. Report in under 200 words: what you fixed, what still differs, and shared needs.

## Dead-control audit (added 17:52)
An audit agent clicks every control on both sites and writes the gaps to private/accordee/DEAD-CONTROLS.md, grouped by route. QA agents: re-read that file now and then, and fix the items for your routes.
