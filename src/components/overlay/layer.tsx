"use client";

import { createContext, useContext } from "react";

/**
 * Stacking: menus, selects, popovers and tooltips sit at z-50, drawers and sheets at z-50,
 * the command palette at 80/81 and dialogs at 90/91. Anything that floats out of a dialog,
 * drawer or sheet is raised to z-[100], as the reference does by hand; here the dialog,
 * drawer and sheet set it for everything inside them, and React context crosses portals.
 */
export const RAISED = "z-[100]";

const Raised = createContext(false);

export function RaisedLayer({ children }: { children: React.ReactNode }) {
  return <Raised.Provider value>{children}</Raised.Provider>;
}

/** True inside a dialog, drawer or sheet: floating content should add RAISED. */
export const useRaised = () => useContext(Raised);
