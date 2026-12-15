"use client";

import { HelpDrawer } from "./HelpDrawer";
import { ThemesDialog } from "./ThemesDialog";
import { QuickChatPanel } from "./chat/QuickChatPanel";

/** Shell-level panels that live inside <main>: Help, Themes, Quick Chat. */
export function ShellOverlays() {
  return (
    <>
      <HelpDrawer />
      <ThemesDialog />
      <QuickChatPanel />
    </>
  );
}
