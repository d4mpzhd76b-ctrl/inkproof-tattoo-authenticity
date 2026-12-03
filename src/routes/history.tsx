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
      { title: "История проверок — Tattoo Authenticity" },
      { name: "description", content: "Поиск, фильтрация и просмотр прошлых отчётов о подлинности фотографий татуировок." },
      { property: "og:title", content: "История проверок — Tattoo Authenticity" },
      { property: "og:description", content: "Поиск, фильтрация и просмотр прошлых отчётов о подлинности фотографий татуировок." },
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
      <PageHeader title="История проверок" sub="Записи хранятся только локально в этом браузере." />
      <Panel>
        <div className="flex flex-col gap-2 border-b border-border p-3 sm:flex-row">
          <label className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <input aria-label="Поиск по имени файла" placeholder="Поиск по имени файла…" value={q} onChange={(e) => setQ(e.target.value)} className={`${field} w-full pl-8`} />
          </label>
          <select aria-label="Фильтр по классификации" value={cls} onChange={(e) => setCls(e.target.value)} className={field}>
            <option value="all">Все классификации</option>
            {CLASSIFICATIONS.map((c) => <option key={c.id} value={c.id}>{c.short}</option>)}
            <option value="unassessed">Не оценено</option>
          </select>
          <select aria-label="Сортировка по дате" value={sort} onChange={(e) => setSort(e.target.value as "desc" | "asc")} className={field}>
            <option value="desc">Сначала новые</option><option value="asc">Сначала старые</option>
          </select>
        </div>
        {records.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <p className="font-medium">Проверок пока нет</p>
            <p className="mt-1 text-sm text-muted-foreground">Запустите первую проверку изображения, и она появится здесь.</p>
            <div className="mt-5 flex justify-center gap-2">
              <Link to="/analysis/new" className={btnPrimary}>Новый анализ</Link>
              <button onClick={restoreSamples} className={btnGhost}>Восстановить примеры</button>
            </div>
          </div>
        ) : rows.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">Нет записей, соответствующих поиску или фильтру.</p>
        ) : (
          <RecordsTable rows={rows} onDelete={(record) => { deleteRecord(record.id); toast("Запись удалена из локальной истории"); }} />
        )}
      </Panel>
    </div>
  );
}
