import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ScanSearch } from "lucide-react";
import { setPendingFile, useRecords } from "@/lib/analysis-store";
import { DemoTag, Dropzone, PageHeader, Panel, btnPrimary } from "@/components/ta/parts";
import { RecordsTable } from "@/components/ta/records-table";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Анализ подлинности изображений — Tattoo Authenticity" },
      { name: "description", content: "Проверяйте фотографии татуировок и выявляйте возможные цифровые изменения." },
      { property: "og:title", content: "Анализ подлинности изображений — Tattoo Authenticity" },
      { property: "og:description", content: "Проверяйте фотографии татуировок и выявляйте возможные цифровые изменения." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const records = useRecords();
  const navigate = useNavigate();
  const stats = [
    { label: "Всего анализов", value: records.length, code: "S-01" },
    { label: "Проверено изображений", value: records.length, code: "S-02" },
    { label: "Сформировано отчётов", value: records.length, code: "S-03" },
  ];
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Анализ подлинности изображений"
        sub="Проверяйте фотографии татуировок. Выявляйте возможные цифровые изменения."
        actions={<Link to="/analysis/new" className={btnPrimary}><ScanSearch className="size-4" />Новый анализ</Link>}
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="border border-border bg-card p-4">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground"><span>{s.code}</span><DemoTag /></div>
            <div className="mt-3 font-mono text-3xl font-semibold text-primary">{String(s.value).padStart(3, "0")}</div>
            <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title="Последние проверки" code="R-01" action={<Link to="/history" className="font-mono text-[11px] uppercase text-primary hover:underline">Вся история</Link>}>
          {records.length ? <RecordsTable rows={records.slice(0, 5)} /> : (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">Проверок пока нет. Загрузите изображение, чтобы начать.</p>
          )}
        </Panel>
        <Panel title="Быстрый старт" code="Q-01">
          <div className="p-4">
            <Dropzone compact label="Начать новую проверку подлинности изображения" onFile={(f) => { setPendingFile(f); void navigate({ to: "/analysis/new" }); }} />
          </div>
        </Panel>
      </div>
    </div>
  );
}
