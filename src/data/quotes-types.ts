// Shapes of the quote and contract detail sample data.
import type { Mesh } from "@/components/ui/entity";
import type { TintTone } from "@/components/ui/badge";

/** Lucide icon name in kebab case ("file-pen-line"); mapped to a component in the page. */
export type IconName = string;

/** One value cell in a details row. */
export type Part =
  | { k: "chip"; href: string; text: string; title: string; icon?: IconName; mesh?: Mesh; av?: number }
  | { k: "lines"; lines: string[]; plain?: boolean }
  | { k: "num"; text: string; sub?: string; tone?: "secondary" | "amber" }
  | { k: "text"; text: string; capitalize?: boolean }
  | { k: "date"; text: string; sub: string; amber?: boolean }
  | { k: "person"; av: number; text: string; btn?: boolean }
  | { k: "badge"; text: string; tone: TintTone };

export type DetailRow = { label: string; icon: IconName; parts: Part[] };
export type Action = { icon: IconName; label: string; primary?: boolean };

export type QuoteLine = { desc: string; detail: string; qty: string; price: string; amount: string };

export type QuoteDetail = {
  id: string;
  title: string;
  status: string;
  tone: TintTone;
  statusTitle: string;
  actions: Action[];
  historyCount?: string;
  rows: DetailRow[];
  /** Small buttons under the rows (Mark expired, Delete quote). */
  footer?: Action[];
  versions?: { v: string; total: string; status: string; tone: TintTone; title: string; href: string; current: boolean }[];
  banner: { text: string; action?: Action; editor?: boolean };
  paper: {
    title: string;
    company: string;
    preparedFor: { company: string; person: string; role: string; email: string };
    dl: [string, string][];
    total: string;
    lines: QuoteLine[];
    sums: [string, string][];
    terms: string;
    signature: { name: string; role: string; date: string; typed?: string; drawn?: boolean } | null;
    ours: string;
    editable?: boolean;
  };
  history: { icon: IconName; text: string; when: string }[];
};
