"use client";

// Companies added with Add Company in this tab: kept in sessionStorage so the list and the
// new company's page (/customers/1000 for the first, as theirs) both find them.

import type { CustomerRow } from "@/data/customers";
import type { NewCompany } from "./AddCompany";

const KEY = "poneglyph:customers:made";
export const FIRST_MADE_ID = 1000;

export type MadeCompany = { row: CustomerRow; nc: NewCompany; founded: string };

export function readMade(): MadeCompany[] {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MadeCompany[]) : [];
  } catch {
    return [];
  }
}

export function saveMade(m: MadeCompany) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...readMade().filter((x) => x.row.id !== m.row.id), m]));
  } catch {}
}

export const nextMadeId = () => Math.max(FIRST_MADE_ID - 1, ...readMade().map((m) => m.row.id)) + 1;
