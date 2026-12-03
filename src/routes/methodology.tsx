import { createFileRoute } from "@tanstack/react-router";
import { Box, Database, Fingerprint, Layers, Sun, Waves } from "lucide-react";
import { PageHeader } from "@/components/ta/parts";

export const Route = createFileRoute("/methodology")({
  head: () => ({
    meta: [
      { title: "Методология — Tattoo Authenticity" },
      { name: "description", content: "Что исследует Tattoo Authenticity: текстура кожи, взаимодействие татуировки с кожей, детали, геометрия, освещение и метаданные." },
      { property: "og:title", content: "Методология — Tattoo Authenticity" },
      { property: "og:description", content: "Признаки, по которым фотографии татуировок проверяются на цифровые изменения." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Methodology,
});

const SECTIONS = [
  { icon: Waves, t: "Текстура кожи", d: "Поиск неестественного сглаживания, повторяющихся текстур и потери естественных деталей кожи." },
  { icon: Layers, t: "Взаимодействие татуировки с кожей", d: "Проверка того, следует ли татуировка поверхности и анатомии тела." },
  { icon: Fingerprint, t: "Согласованность деталей", d: "Поиск неправдоподобных микродеталей, несогласованных линий и избыточной резкости." },
  { icon: Box, t: "Геометрия и повторы", d: "Анализ симметрии, повторяющихся узоров и структурных несоответствий." },
  { icon: Sun, t: "Свет и тени", d: "Поиск неестественной плотности чёрного, несогласованного освещения и подозрительных градиентов." },
  { icon: Database, t: "Метаданные", d: "Анализ доступных метаданных изображения и сведений о его происхождении." },
];

function Methodology() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Методология" sub="Признаки, по которым Tattoo Authenticity оценивает, был ли внешний вид реальной татуировки изменён цифровыми средствами." />
      <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
        {SECTIONS.map((s, i) => (
          <article key={s.t} className="bg-card p-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] text-primary">M-{String(i + 1).padStart(2, "0")}</span>
              <s.icon className="size-4 text-primary" />
              <h2 className="font-semibold">{s.t}</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
          </article>
        ))}
      </div>
      <aside className="mt-6 border-l-2 border-warning bg-warning/10 p-5">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-warning">Важно</h2>
        <p className="mt-2 text-sm">Ни один отдельный показатель не доказывает, что изображение подвергалось манипуляции. Результаты следует интерпретировать как совокупность признаков. Отсутствие метаданных не доказывает ИИ-манипуляцию.</p>
      </aside>
    </div>
  );
}
