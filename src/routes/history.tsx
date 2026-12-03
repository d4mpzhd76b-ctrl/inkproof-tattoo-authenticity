import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CLASSIFICATIONS, deleteRecord, restoreSamples, useRecords } from "@/lib/analysis-store";
import { PageHeader, Panel, btnGhost, btnPrimary } from "@/components/ta/parts";
import { RecordsTable } from "@/components/ta/records-table";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Analysis History — Tattoo Authenticity" },
      { name: "description", content: "Search, filter and reopen past tattoo image integrity reports." },
      { property: "og:title", content: "Analysis History — Tattoo Authenticity" },
      { property: "og:description", content: "Search, filter and reopen past tattoo image integrity reports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HistoryPage,
});

const field = "h-9 border border-input bg-background px-3 font-mono text-xs outline-hidden focus:border-primary";

function HistoryPage() {
  const records = useRecords();
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("all");
  const [sort, setSort] = useState<"desc" | "asc">("desc");
  const rows = useMemo(() => records
    .filter((r) => r.fileName.toLowerCase().includes(q.toLowerCase()))
    .filter((r) => cls === "all" || (cls === "unassessed" ? r.classification === null : r.classification === cls))
    .sort((a, b) => (sort === "desc" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt)), [records, q, cls, sort]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Analysis History" sub="Records are stored locally in this browser only." />
      <Panel>
        <div className="flex flex-col gap-2 border-b border-border p-3 sm:flex-row">
          <label className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <input aria-label="Search by file name" placeholder="Search by file name…" value={q} onChange={(e) => setQ(e.target.value)} className={`${field} w-full pl-8`} />
          </label>
          <select aria-label="Filter by classification" value={cls} onChange={(e) => setCls(e.target.value)} className={field}>
            <option value="all">All classifications</option>
            {CLASSIFICATIONS.map((c) => <option key={c.id} value={c.id}>{c.short}</option>)}
            <option value="unassessed">Not assessed</option>
          </select>
          <select aria-label="Sort by date" value={sort} onChange={(e) => setSort(e.target.value as "desc" | "asc")} className={field}>
            <option value="desc">Newest first</option><option value="asc">Oldest first</option>
          </select>
        </div>
        {records.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <p className="font-medium">No analyses yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Run your first image integrity analysis to see it here.</p>
            <div className="mt-5 flex justify-center gap-2">
              <Link to="/analysis/new" className={btnPrimary}>New Analysis</Link>
              <button onClick={restoreSamples} className={btnGhost}>Restore samples</button>
            </div>
          </div>
        ) : rows.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">No records match your search or filter.</p>
        ) : (
          <RecordsTable rows={rows} onDelete={(id) => { deleteRecord(id); toast("Record deleted from local history"); }} />
        )}
      </Panel>
    </div>
  );
}
