"use client";

// The Documents library: type tabs, table or cards, company filter, upload, preview window and view settings.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  CalendarDays,
  CircleArrowDown,
  CloudUpload,
  Download,
  File,
  FileText,
  FileUp,
  HardDrive,
  LayoutGrid,
  Link2,
  Settings2,
  Shapes,
  Star,
  Table2,
  TextAlignStart,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { FilterTabs, Segmented, avatarBg, cn } from "@/components/ui";
import { CUSTOMERS, DOCUMENTS, DOC_TABS, KIND_OF, ME, type DocTab, type DocumentRow } from "@/data/documents";
import { DocIcon } from "./DocIcon";
import { DocumentCards, fileName, type CardActions } from "./DocumentCards";
import { HeaderSearch } from "./HeaderSearch";
import { ManageView, type ViewState } from "./ManageView";
import { SelectBox, useToast } from "./overlays";
import { PreviewWindow } from "./PreviewWindow";
import { RecordTable, type RecordColumn, type Sort } from "./RecordTable";
import { UploadDialog, formatSize, typeOf, type PickedFile } from "./UploadDialog";

const COLUMNS: RecordColumn<DocumentRow>[] = [
  {
    key: "document",
    label: "Document",
    icon: File,
    width: 280,
    sticky: true,
    sortValue: (d) => d.title,
    render: (d) => (
      <span className="flex min-w-0 items-center gap-2">
        <DocIcon type={d.type} />
        <span className="truncate text-label text-textPrimary">{d.title}</span>
      </span>
    ),
  },
  {
    key: "company",
    label: "Company",
    icon: Building2,
    width: 220,
    sortValue: (d) => d.company,
    render: (d) => (
      <div className="flex min-w-0 items-center gap-2.5">
        <span className={cn("size-4 shrink-0 rounded-chip", d.mesh)} />
        <span className="truncate text-label text-textPrimary">{d.company}</span>
      </div>
    ),
  },
  { key: "type", label: "Type", icon: Shapes, width: 110, sortValue: (d) => d.type, render: (d) => <span className="text-label text-textSecondary">{d.type}</span> },
  {
    key: "description",
    label: "Description",
    icon: TextAlignStart,
    width: 360,
    sortValue: (d) => d.description,
    render: (d) => <span className="truncate text-label text-textMuted">{d.description}</span>,
  },
  {
    key: "uploader",
    label: "Uploaded by",
    icon: UserRound,
    width: 190,
    sortValue: (d) => d.uploader,
    render: (d) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className="size-5 shrink-0 rounded-full" style={avatarBg(d.avatar)} />
        <span className="truncate text-label text-textPrimary">{d.uploader}</span>
      </span>
    ),
  },
  { key: "uploaded", label: "Uploaded", icon: CalendarDays, width: 170, sortValue: (d) => -d.id, render: (d) => <span className="text-label text-textPrimary tabular-nums">{d.uploaded}</span> },
  { key: "size", label: "Size", icon: HardDrive, width: 110, sortValue: (d) => d.size, render: (d) => <span className="text-label text-textSecondary tabular-nums">{d.size}</span> },
];

const SORT_FIELDS = ["document", "company", "type", "uploader", "uploaded"].map((k) => {
  const c = COLUMNS.find((x) => x.key === k)!;
  return { value: k, label: c.label };
});

const ALL = "all";

const VIEW_KEY = "poneglyph:documents-view";

function Library() {
  const toast = useToast();
  const [docs, setDocs] = useState<DocumentRow[]>(DOCUMENTS);
  const [query, setQuery] = useState("");
  const [company, setCompany] = useState(ALL);
  const [preview, setPreview] = useState<DocumentRow | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [upload, setUpload] = useState(false);
  const [dropped, setDropped] = useState<PickedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const nextId = useRef(100);
  const [view, setView] = useState<ViewState>({
    layout: "table",
    rowHeight: "default",
    colWidth: "default",
    hidden: new Set(),
    filter: ALL,
    sortKey: null,
    sortDesc: false,
  });
  // The layout (table or cards) is remembered per browser, like the reference.
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(VIEW_KEY) ?? "null");
      if (v?.layout === "cards" || v?.layout === "table") setView((cur) => ({ ...cur, layout: v.layout }));
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (restored) localStorage.setItem(VIEW_KEY, JSON.stringify({ layout: view.layout }));
  }, [restored, view.layout]);
  const tab = view.filter as DocTab;
  const sort: Sort = view.sortKey ? { key: view.sortKey, dir: view.sortDesc ? "desc" : "asc" } : null;

  const companies = useMemo(() => {
    const names = Array.from(new Set(docs.map((d) => d.company))).sort((a, b) => a.localeCompare(b));
    return [{ value: ALL, label: "All companies" }, ...names.map((n) => ({ value: n, label: n }))];
  }, [docs]);

  const scoped = docs.filter((d) => (company === ALL || d.company === company) && (!query || `${d.title} ${d.company} ${d.description}`.toLowerCase().includes(query.toLowerCase())));
  const count = (t: DocTab) => (t === ALL ? scoped.length : scoped.filter((d) => KIND_OF[d.type] === t).length);
  const rows = tab === ALL ? scoped : scoped.filter((d) => KIND_OF[d.type] === tab);
  const tabs = DOC_TABS.map((t) => ({ value: t.value, label: t.label, count: count(t.value) }));

  const remove = useCallback(
    (d: DocumentRow) => {
      setPreview((p) => (p?.id === d.id ? null : p));
      let index = -1;
      setDocs((all) => {
        index = all.findIndex((x) => x.id === d.id);
        return all.filter((x) => x.id !== d.id);
      });
      toast({
        icon: Trash2,
        text: `${fileName(d)} moved to Trash`,
        undo: () =>
          setDocs((all) => {
            if (all.some((x) => x.id === d.id)) return all;
            const out = [...all];
            out.splice(Math.max(0, index), 0, d);
            return out;
          }),
      });
    },
    [toast],
  );

  const act: CardActions = {
    open: setPreview,
    copy: (d) => toast({ icon: Link2, text: `Link to ${fileName(d)} copied` }),
    download: (d) => toast({ icon: Download, text: `Downloaded ${fileName(d)}` }),
    favorite: (d) => toast({ icon: Star, text: `${fileName(d)} added to favorites` }),
    remove,
  };

  const onUpload = (files: PickedFile[], companyId: number, description: string) => {
    const c = CUSTOMERS.find((x) => x.id === companyId)!;
    const added: DocumentRow[] = files.map((f) => ({
      id: nextId.current++,
      title: f.name.replace(/\.[^.]+$/, ""),
      company: c.name,
      companyId: c.id,
      mesh: c.mesh,
      type: typeOf(f.name),
      description,
      uploader: ME.name,
      avatar: ME.avatar,
      uploaded: "Today",
      group: "Uploaded today",
      size: formatSize(f.size),
    }));
    setDocs((all) => [...added, ...all]);
    setUpload(false);
    toast({ icon: FileUp, text: `${files.length} document${files.length === 1 ? "" : "s"} uploaded to ${c.name}` });
  };

  const hasFiles = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes("Files");

  return (
    <>
      <TopBar icon={<FileText className="size-4 shrink-0 text-textMuted" />} title="Documents" center={<HeaderSearch value={query} onChange={setQuery} placeholder="Search documents" />} />
      <div
        data-dw=""
        className="flex min-h-0 w-full flex-1 animate-fade-in flex-col"
        onDragEnter={(e) => {
          if (!hasFiles(e)) return;
          dragDepth.current++;
          setDragging(true);
        }}
        onDragOver={(e) => {
          if (hasFiles(e)) e.preventDefault();
        }}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setDragging(false);
        }}
        onDrop={(e) => {
          if (!hasFiles(e)) return;
          e.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          setDropped(Array.from(e.dataTransfer.files).map((f) => ({ name: f.name, size: f.size })));
          setUpload(true);
        }}
      >
        <div className="box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between gap-4 border-b border-borderDark bg-appBg px-2">
          <FilterTabs label="Document type" items={tabs} value={tab} onChange={(v) => setView({ ...view, filter: v })} />
          <div className="flex shrink-0 items-center gap-1.5">
            <Segmented
              variant="tab"
              label="Layout"
              value={view.layout}
              onChange={(v) => setView({ ...view, layout: v })}
              items={[
                { value: "table", icon: Table2, ariaLabel: "Table" },
                { value: "cards", icon: LayoutGrid, ariaLabel: "Cards" },
              ]}
            />
            <button
              type="button"
              title="Edit view"
              onClick={() => setDrawer(true)}
              className="hidden h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg md:flex"
            >
              <Settings2 className="size-4 shrink-0 text-textMuted" />
              <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Edit View</span>
            </button>
            <button
              type="button"
              title="Edit view"
              aria-label="Edit view"
              onClick={() => setDrawer(true)}
              className="flex h-control w-control shrink-0 cursor-pointer flex-row items-center justify-center gap-1.5 rounded-md px-0 py-1 transition-colors hover:bg-panelBg md:hidden"
            >
              <Settings2 className="size-4 shrink-0 text-textMuted" />
            </button>
            <SelectBox
              label="Company"
              value={company}
              onChange={setCompany}
              options={companies}
              triggerClassName="h-control w-48 rounded-md border border-borderDark bg-transparent px-3 py-2 text-label text-textPrimary transition-[color,box-shadow]"
            />
            <button
              type="button"
              onClick={() => {
                setDropped([]);
                setUpload(true);
              }}
              className="flex h-control shrink-0 items-center gap-1.5 rounded-md bg-brand px-2.5 text-label text-brandFg shadow-xs transition-opacity hover:opacity-90"
            >
              <Upload className="size-3.5" />
              Upload
            </button>
          </div>
        </div>
        {view.layout === "table" ? (
          <div key="table" className="flex min-h-0 flex-1 flex-col">
            <RecordTable
              label="Documents"
              columns={COLUMNS.filter((c) => !view.hidden.has(c.key))}
              rows={rows}
              rowKey={(d) => String(d.id)}
              onRowClick={setPreview}
              sort={sort}
              onSort={(s) => setView({ ...view, sortKey: s?.key ?? null, sortDesc: s?.dir === "desc" })}
            />
          </div>
        ) : (
          <DocumentCards key="cards" docs={rows} act={act} />
        )}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-2 z-10 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-textPrimary/40 bg-appBg/85 transition-opacity duration-(--motion-base)",
            dragging ? "opacity-100" : "opacity-0",
          )}
        >
          <CloudUpload className="size-7 text-textSecondary" />
          <span className="text-body text-textPrimary">Drop files to upload</span>
          <span className="text-caption text-textMuted">You&apos;ll pick the company next</span>
        </div>
        {preview && (
          <PreviewWindow
            key={preview.id}
            doc={preview}
            onClose={() => setPreview(null)}
            onCopy={() => act.copy(preview)}
            onDownload={() => act.download(preview)}
            onDelete={() => remove(preview)}
          />
        )}
        <ManageView
          open={drawer}
          onClose={() => setDrawer(false)}
          view={view}
          setView={setView}
          columns={COLUMNS.map((c) => ({ key: c.key, label: c.label, icon: c.icon, locked: c.key === "document" }))}
          filters={DOC_TABS.map((t) => ({ value: t.value, label: t.label, caption: `${count(t.value)} documents` }))}
          sortFields={SORT_FIELDS}
          onCopyLink={() => toast({ icon: Link2, text: "Link to this view copied" })}
          onExport={() => toast({ icon: CircleArrowDown, text: "Exported Documents.csv" })}
        />
      </div>
      <UploadDialog open={upload} onOpenChange={setUpload} initialFiles={dropped} onUpload={onUpload} />
    </>
  );
}

export function DocumentsView() {
  return <Library />;
}
