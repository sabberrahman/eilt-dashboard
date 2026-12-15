"use client";

// "Upload documents": pick files, file them under a company, add a line about what's in them.
import { useEffect, useRef, useState } from "react";
import { CloudUpload, X } from "lucide-react";
import { cn } from "@/components/ui";
import { CUSTOMERS, type DocType } from "@/data/documents";
import { DocIcon } from "./DocIcon";
import { Modal, ModalClose, SelectBox } from "./overlays";

export type PickedFile = { name: string; size: number };

export function typeOf(name: string): DocType {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "csv") return "CSV";
  if (ext === "xls" || ext === "xlsx") return "XLSX";
  if (ext === "ppt" || ext === "pptx") return "PPTX";
  if (ext === "doc" || ext === "docx") return "DOCX";
  return "PDF";
}

export function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const OPTIONS = CUSTOMERS.map((c) => ({
  value: String(c.id),
  label: c.name,
  lead: <span className={cn("size-4 shrink-0 rounded", c.mesh)} />,
}));

export function UploadDialog({
  open,
  onOpenChange,
  initialFiles,
  onUpload,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initialFiles: PickedFile[];
  onUpload: (files: PickedFile[], companyId: number, description: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [company, setCompany] = useState<string | undefined>(undefined);
  const [desc, setDesc] = useState("");
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (open) {
      setFiles(initialFiles);
      setCompany(undefined);
      setDesc("");
    }
  }, [open, initialFiles]);

  const add = (list: FileList | null) => {
    if (!list) return;
    setFiles((f) => [...f, ...Array.from(list).map((x) => ({ name: x.name, size: x.size }))]);
  };

  const ready = files.length > 0 && !!company;

  return (
    <Modal open={open} onOpenChange={onOpenChange} width={560} title="Upload documents" description="Every document is filed under a company.">
      <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-6 pt-5 pb-2">
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            add(e.dataTransfer.files);
          }}
          className={cn(
            "flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-8 text-center transition-[background-color,border-color] duration-(--motion-base)",
            over ? "border-textMuted bg-panelBg" : "border-borderDark hover:border-textMuted/60 hover:bg-panelBg/50",
          )}
        >
          <span className={cn("flex size-11 items-center justify-center rounded-xl border border-borderDark bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth", over && "-translate-y-0.5")}>
            <CloudUpload className="size-5 text-textSecondary" />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-label text-textPrimary">
              Drop files here or <span className="underline underline-offset-2">browse</span>
            </span>
            <span className="text-caption text-textMuted">PDF, Word, Excel, PowerPoint, CSV or images, up to 50 MB each</span>
          </span>
          <input
            ref={input}
            type="file"
            multiple
            className="sr-only"
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
          />
        </button>
        {files.length > 0 && (
          <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex animate-[nw-rise_300ms_var(--ease-smooth)_both] items-center gap-3 border-b border-borderDark px-3 py-2.5 last:border-b-0">
                <DocIcon type={typeOf(f.name)} />
                <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{f.name}</span>
                <span className="text-caption text-textMuted tabular-nums">{formatSize(f.size)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => setFiles((all) => all.filter((_, j) => j !== i))}
                  className="flex size-6 items-center justify-center rounded text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-col gap-2">
          <span className="text-caption text-textMuted">Company</span>
          <SelectBox
            value={company}
            onChange={setCompany}
            options={OPTIONS}
            placeholder="Choose a company"
            triggerClassName="h-control-lg w-full rounded-md border border-borderDark bg-appBg px-3 py-2 text-label text-textPrimary transition-colors focus-visible:border-textMuted"
          />
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-caption text-textMuted">Description</span>
          <textarea
            rows={2}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="What's in it, e.g. “Signed renewal for 2027, 40 extra seats.”"
            className="h-auto w-full min-w-0 resize-none rounded-md border border-borderDark bg-appBg px-3 py-2 text-label leading-5 text-textPrimary transition-colors outline-none placeholder:text-textMuted focus:border-textMuted"
          />
        </label>
      </div>
      <div className="flex shrink-0 items-center justify-end gap-2 px-6 pt-3 pb-6">
        <ModalClose asChild>
          <button type="button" className="h-control-lg rounded-md px-3 text-label text-textSecondary transition-colors hover:bg-panelBg">
            Cancel
          </button>
        </ModalClose>
        <button
          type="button"
          disabled={!ready}
          onClick={() => company && onUpload(files, Number(company), desc)}
          className="h-control-lg rounded-md bg-brand px-4 text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
        >
          {files.length === 0 ? "Upload" : `Upload ${files.length} file${files.length === 1 ? "" : "s"}`}
        </button>
      </div>
    </Modal>
  );
}
