// The coloured file mark used for a document everywhere: table, cards, preview, upload list.
import { FileSpreadsheet, FileText, Presentation } from "lucide-react";
import { cn } from "@/components/ui";
import type { DocType } from "@/data/documents";

export function DocIcon({ type, className = "size-4" }: { type: DocType; className?: string }) {
  if (type === "CSV" || type === "XLSX") return <FileSpreadsheet className={cn("shrink-0 text-green-600 dark:text-green-500", className)} />;
  if (type === "PPTX") return <Presentation className={cn("shrink-0 text-orange-500", className)} />;
  if (type === "DOCX") return <FileText className={cn("shrink-0 text-blue-500", className)} />;
  return <FileText className={cn("shrink-0 text-red-500", className)} />;
}
