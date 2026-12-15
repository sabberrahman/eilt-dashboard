"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleArrowDown, FileSpreadsheet, Upload } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Button } from "@/components/ui";
import { Select } from "@/components/overlay";
import { CancelButton, IconTile, SmallButton, done, selectW } from "@/components/settings-b/bits";
import { CUSTOMER_TARGETS, EXPORTS, HISTORY, LEAD_TARGETS, SAMPLES, SKIP, type ImportKind, type ImportRecord, type SampleFile } from "@/data/settings-b-imports";

const KINDS = [
  { value: "customers", label: "Customers" },
  { value: "leads", label: "Leads" },
];
const one = (k: ImportKind) => (k === "customers" ? "customer" : "lead");

/** Minimal CSV reader: quoted cells, doubled quotes, commas and newlines inside quotes. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push(cell), (cell = "");
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell), rows.push(row), (row = []), (cell = "");
    } else cell += c;
  }
  if (cell || row.length) row.push(cell), rows.push(row);
  return rows.filter((r) => r.some((v) => v.trim()));
}

/** Guess the field for a CSV header, or skip it. */
function guess(header: string, targets: string[]): string {
  const h = header.toLowerCase().replace(/[^a-z]/g, "");
  const alias: Record<string, string> = {
    company: "Company name", name: "Company name", companyname: "Company name", city: "Location", location: "Location", country: "Location",
    contact: targets.includes("Founder") ? "Founder" : "Contact name", founder: "Founder", headcount: "Employees", employees: "Employees", size: "Employees",
    domain: "Website", website: "Website", url: "Website", segment: "Tags", tags: "Tags", email: "Contact email", dealvalue: "Value per year", value: "Value per year",
    stage: "Stage", source: "Source",
  };
  const t = alias[h];
  return t && targets.includes(t) ? t : SKIP;
}

function Wizard({ kind, file, onCancel, onImport }: { kind: ImportKind; file: SampleFile; onCancel: () => void; onImport: (n: number) => void }) {
  const targets = kind === "customers" ? CUSTOMER_TARGETS : LEAD_TARGETS;
  const [map, setMap] = useState(file.columns.map((c) => c.target));
  const shown = file.columns.map((c, i) => ({ i, target: map[i] })).filter((c) => c.target !== SKIP);
  const preview = file.rows.slice(0, 4);
  return (
    <div id="setting-import" data-setting="import" className="flex animate-fade flex-col gap-4 px-4 py-4 md:px-5">
      <div className="flex items-center gap-3">
        <IconTile icon={FileSpreadsheet} />
        <span className="flex flex-col">
          <span className="text-body text-textPrimary">{file.name}</span>
          <span className="text-label text-textMuted">
            {file.rows.length} rows · match each column to a {one(kind)} field
          </span>
        </span>
      </div>
      <div className="flex flex-col divide-y divide-borderDark rounded-lg border border-borderDark">
        {file.columns.map((c, i) => (
          <div key={c.header + i} className="flex flex-wrap items-center gap-3 px-3 py-2">
            <span className="w-36 truncate font-mono text-caption text-textSecondary">{c.header}</span>
            <ArrowRight className="size-3.5 text-textMuted" />
            <Select
              aria-label={`Map ${c.header}`}
              value={map[i]}
              options={[...targets, SKIP].map((t) => ({ value: t, label: t }))}
              onValueChange={(v) => setMap((m) => m.map((x, j) => (j === i ? v : x)))}
              className={selectW("sm:w-[180px]")}
            />
            <span className="min-w-0 flex-1 truncate text-caption text-textMuted">e.g. {file.rows[0]?.[i] ?? ""}</span>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg border border-borderDark">
        <table className="w-full min-w-[480px] text-caption">
          <thead>
            <tr className="border-b border-borderDark bg-panelBg/60 text-left text-textMuted">
              {shown.map((c) => (
                <th key={c.i} className="px-3 py-2 font-normal">
                  {c.target}
                </th>
              ))}
            </tr>
          </thead>
          {/* Every row keeps its hairline, the last one too, as in the reference (35px rows). */}
          <tbody>
            {preview.map((r, ri) => (
              <tr key={ri} className="border-b border-borderDark">
                {shown.map((c) => (
                  <td key={c.i} className="px-3 py-2 text-textPrimary">
                    {r[c.i]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-label text-textMuted">Preview of the first {preview.length} rows.</span>
        <div className="flex gap-2">
          <CancelButton lg onClick={onCancel} />
          <Button variant="primary" className="h-control-lg" disabled={!shown.length} onClick={() => onImport(file.rows.length)}>
            Import {file.rows.length} {one(kind)}s
          </Button>
        </div>
      </div>
    </div>
  );
}

function ImportSection({ onImported }: { onImported: (r: ImportRecord) => void }) {
  const [kind, setKind] = useState<ImportKind>("customers");
  const [file, setFile] = useState<SampleFile | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const read = async (f: File) => {
    const rows = parseCsv(await f.text());
    const [head, ...body] = rows;
    if (!head || !body.length) return done(`${f.name} has no rows to import`);
    const targets = kind === "customers" ? CUSTOMER_TARGETS : LEAD_TARGETS;
    setFile({ name: f.name, columns: head.map((h) => ({ header: h.trim(), target: guess(h, targets) })), rows: body });
  };

  return (
    <SettingsSection
      title={`Import ${kind}`}
      action={file ? undefined : <Select aria-label="What to import" value={kind} options={KINDS} onValueChange={(v) => setKind(v as ImportKind)} className={selectW("sm:w-[140px]")} />}
    >
      {file ? (
        <Wizard
          key={file.name + kind}
          kind={kind}
          file={file}
          onCancel={() => setFile(null)}
          onImport={(n) => {
            const when = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
            onImported({ id: `h${Date.now()}`, file: file.name, kind, count: n, when: `Today, ${when}` });
            setFile(null);
            done(`Imported ${n} ${one(kind)}s`);
          }}
        />
      ) : (
        <div id="setting-import" data-setting="import" className="flex flex-col items-center gap-3 px-4 py-8 text-center md:px-5">
          <span className="flex size-11 items-center justify-center rounded-xl border border-borderDark bg-appBg">
            <Upload className="size-5 text-textMuted" />
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-body text-textPrimary">Upload a CSV file</span>
            <span className="text-label text-textMuted">One {one(kind)} per row, with a header row. You&apos;ll match columns next.</span>
          </div>
          <div className="flex gap-2">
            <Button variant="primary" className="h-control-lg" onClick={() => input.current?.click()}>
              Choose file
            </Button>
            <input
              ref={input}
              type="file"
              accept=".csv,text/csv"
              aria-label="CSV file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void read(f);
                e.target.value = "";
              }}
            />
            <SmallButton onClick={() => setFile(SAMPLES[kind])}>Use a sample file</SmallButton>
          </div>
        </div>
      )}
    </SettingsSection>
  );
}

export default function ImportsSettings() {
  const router = useRouter();
  const [history, setHistory] = useState(HISTORY);
  return (
    <SettingsScreen title="Imports / Exports" intro="Bring customers or leads in from a spreadsheet or another CRM, and take your data with you any time.">
      <ImportSection onImported={(r) => setHistory((h) => [r, ...h])} />

      <SettingsSection title="Export">
        {EXPORTS.map((x) => (
          <SettingRow key={x.id} id={x.id === "backup" ? x.id : undefined} layout="inline" title={x.title} description={x.description}>
            <SmallButton icon={CircleArrowDown} className="[&_svg]:size-4" mutedIcon onClick={() => done(x.toast)}>
              {x.format}
            </SmallButton>
          </SettingRow>
        ))}
      </SettingsSection>

      <SettingsSection title="History">
        {history.map((h) => (
          <SettingRow key={h.id} layout="inline" lead={<IconTile icon={FileSpreadsheet} />} title={h.file} description={`${h.count} ${one(h.kind)}s · ${h.when}`}>
            <SmallButton onClick={() => router.push(h.kind === "customers" ? "/customers" : "/leads")}>View {h.kind}</SmallButton>
          </SettingRow>
        ))}
      </SettingsSection>
    </SettingsScreen>
  );
}
