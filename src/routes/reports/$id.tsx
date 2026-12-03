import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, FileWarning, Printer } from "lucide-react";
import { useState } from "react";
import { CLASSIFICATIONS, formatBytes, formatDate, useRecord } from "@/lib/analysis-store";
import { ClassBadge, PageHeader, Panel, Thumb, btnGhost, btnPrimary } from "@/components/ta/parts";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reports/$id")({
  head: () => ({
    meta: [
      { title: "Отчёт об анализе изображения — Tattoo Authenticity" },
      { name: "description", content: "Криминалистический отчёт о подлинности фотографии татуировки." },
      { property: "og:title", content: "Отчёт об анализе изображения — Tattoo Authenticity" },
      { property: "og:description", content: "Криминалистический отчёт о подлинности фотографии татуировки." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Report,
});

const INDICATORS = [
  { name: "Естественность текстуры кожи", what: "Проверка на неестественное сглаживание, повторяющиеся текстуры и потерю естественных пор и мелких линий вокруг татуировки." },
  { name: "Согласованность деталей татуировки", what: "Сопоставление толщины линий, правдоподобия микродеталей и резкости с остальной частью снимка." },
  { name: "Геометрия и повторы", what: "Поиск неправдоподобно идеальной симметрии, клонированных элементов и структурных разрывов в узорах." },
  { name: "Свет и тени", what: "Оценка плотности чёрного, направления бликов и градиентов относительно освещения сцены." },
  { name: "Анатомическая согласованность", what: "Проверка того, следует ли рисунок изгибам, складкам и растяжению поверхности тела." },
  { name: "Метаданные изображения", what: "Анализ EXIF, сведений о программном обеспечении и данных о происхождении (например, C2PA), если они есть." },
];

function Indicator({ name, what }: { name: string; what: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-accent/30">
        <span className="size-2 shrink-0 border border-muted-foreground" />
        <span className="min-w-0 flex-1 text-sm font-medium">{name}</span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Не оценивалось</span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-2 px-4 pb-4 pl-9 text-sm text-muted-foreground">
          <p>{what}</p>
          <p className="font-mono text-xs">СТАТУС: модуль анализа не подключён — измерения по этому показателю не проводились.</p>
        </div>
      )}
    </div>
  );
}

function Report() {
  const { id } = Route.useParams();
  const r = useRecord(id);
  if (!r) {
    return (
      <div className="mx-auto max-w-lg border border-border bg-card p-8 text-center">
        <FileWarning className="mx-auto size-8 text-muted-foreground" />
        <h1 className="mt-3 text-lg font-semibold">Отчёт не найден</h1>
        <p className="mt-1 text-sm text-muted-foreground">Возможно, отчёт был удалён из локальной истории.</p>
        <Link to="/history" className={cn(btnGhost, "mt-5")}>Открыть историю</Link>
      </div>
    );
  }
  const ext = r.fileName.split(".").pop()?.toUpperCase() ?? "—";
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 border border-warning/50 bg-warning/10 px-4 py-2.5 text-center font-mono text-xs font-semibold tracking-widest text-warning">
        ДЕМО-ОТЧЁТ — НЕ ЯВЛЯЕТСЯ НАСТОЯЩЕЙ КРИМИНАЛИСТИЧЕСКОЙ ЭКСПЕРТИЗОЙ
      </div>
      <PageHeader title="Отчёт об анализе изображения" sub={`Идентификатор отчёта ${r.id.toUpperCase()}`} actions={
        <div className="no-print flex gap-2">
          <Link to="/" className={btnGhost}>Вернуться на главную</Link>
          <button onClick={() => window.print()} className={btnPrimary}><Printer className="size-4" />Экспортировать отчёт</button>
        </div>
      } />
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Panel title="Образец" code="F-00">
            <Thumb url={r.imageUrl} className="aspect-[4/5] w-full border-0" />
            <dl className="divide-y divide-border border-t border-border font-mono text-xs">
              {[["Файл", r.fileName], ["Режим", r.mode === "deep" ? "Глубокий анализ" : "Быстрая проверка"], ["Дата", formatDate(r.createdAt)], ["Статус", r.isSample ? "Пример записи" : "Демо · модуль отключён"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 px-4 py-2"><dt className="text-muted-foreground">{k}</dt><dd className="truncate text-right">{v}</dd></div>
              ))}
            </dl>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Классификация результата" code="C-00">
            <div className="p-4">
              <div className="grid gap-1.5 sm:grid-cols-4">
                {CLASSIFICATIONS.map((c) => {
                  const active = c.id === r.classification;
                  return (
                    <div key={c.id} className={cn("border p-3", active ? "border-primary bg-accent/40 glow" : "border-border opacity-60")}>
                      <div className="font-mono text-[10px] text-muted-foreground">УРОВЕНЬ {c.level}</div>
                      <div className="mt-1 text-xs leading-snug">{c.label}</div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                Текущая: <ClassBadge value={r.classification} />
                {r.isSample ? "Иллюстративная метка — только для демонстрации интерфейса." : "Классификация отсутствует — модуль анализа не подключён."}
              </p>
            </div>
          </Panel>
          <Panel title="Общая оценка" code="A">
            <div className="space-y-2 p-4 text-sm text-muted-foreground">
              <p>Отчёт сформирован в демонстрационном режиме. Попиксельный, статистический анализ и анализ метаданных не проводились, поэтому никаких выводов об этой фотографии на его основе сделать нельзя.</p>
              <p>После подключения модуль будет различать оригинальную фотографию, обычную ретушь, улучшение с помощью ИИ и ИИ-манипуляцию самой татуировкой — всегда как совокупность признаков, а не как доказательство.</p>
            </div>
          </Panel>
          <Panel title="Показатели анализа" code="B">{INDICATORS.map((i) => <Indicator key={i.name} {...i} />)}</Panel>
          <Panel title="Подозрительные области" code="C">
            <div className="grid gap-px bg-border sm:grid-cols-2">
              <figure className="bg-card p-3"><figcaption className="mb-2 font-mono text-[10px] uppercase text-muted-foreground">Оригинал</figcaption><Thumb url={r.imageUrl} className="aspect-square w-full" /></figure>
              <figure className="bg-card p-3">
                <figcaption className="mb-2 font-mono text-[10px] uppercase text-muted-foreground">Слой анализа · тепловая карта</figcaption>
                <div className="relative grid aspect-square w-full place-items-center border border-dashed border-border bg-grid p-6 text-center">
                  <div>
                    <div className="mx-auto mb-3 h-2 w-32 bg-linear-to-r from-success/40 via-warning/40 to-destructive/40" />
                    <p className="font-mono text-xs text-muted-foreground">Место для тепловой карты</p>
                    <p className="mt-1 text-xs text-muted-foreground">Области не отмечены. Слой появится после подключения модуля анализа.</p>
                  </div>
                </div>
              </figure>
            </div>
          </Panel>
          <Panel title="Технические характеристики" code="D">
            <dl className="grid font-mono text-xs sm:grid-cols-2">
              {[["Формат файла", `${ext} (${r.fileType})`], ["Разрешение", r.width ? `${r.width} × ${r.height} пикс.` : "Неизвестно"], ["Размер файла", formatBytes(r.fileSize)], ["Последнее изменение", r.lastModified ? formatDate(r.lastModified) : "Нет данных"], ["Встроенные метаданные", "В этой версии не считываются"], ["Модуль анализа", "НЕ ПОДКЛЮЧЁН"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-border px-4 py-2.5 sm:odd:border-r"><dt className="text-muted-foreground">{k}</dt><dd className={cn("text-right", v === "НЕ ПОДКЛЮЧЁН" && "text-warning")}>{v}</dd></div>
              ))}
            </dl>
          </Panel>
          <Panel title="Заключение" code="E">
            <p className="p-4 text-sm">Автоматический анализ сам по себе не может доказать факт манипуляции. Любой будущий результат следует оценивать вместе с исходными файлами, документацией процесса работы мастера и заключением эксперта. Одна лишь оценка никогда не является основанием обвинять тату-мастера в обмане.</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
