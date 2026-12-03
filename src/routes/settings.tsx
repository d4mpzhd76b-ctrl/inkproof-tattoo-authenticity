import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader, Panel } from "@/components/ta/parts";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Настройки — Tattoo Authenticity" },
      { name: "description", content: "Настройки интерфейса, языка, конфиденциальности и обработки данных." },
      { property: "og:title", content: "Настройки — Tattoo Authenticity" },
      { property: "og:description", content: "Настройки интерфейса, языка, конфиденциальности и обработки данных." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => { if (localStorage.getItem("ta.theme") === "light") setTheme("light"); }, []);
  const apply = (t: "dark" | "light") => {
    setTheme(t);
    localStorage.setItem("ta.theme", t);
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(t);
  };
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Настройки" />
      <Panel title="Тема интерфейса" code="P-01">
        <div className="flex gap-2 p-4">
          {(["dark", "light"] as const).map((t) => (
            <button key={t} aria-pressed={theme === t} onClick={() => apply(t)} className={cn("border px-4 py-2 font-mono text-xs uppercase tracking-wider", theme === t ? "border-primary text-primary" : "border-border text-muted-foreground")}>{t === "dark" ? "Тёмная криминалистическая" : "Светлая лабораторная"}</button>
          ))}
        </div>
      </Panel>
      <Panel title="Язык" code="P-02">
        <div className="flex items-center justify-between p-4 text-sm"><span>Русский</span><span className="font-mono text-[10px] uppercase text-muted-foreground">Другие языки появятся позже</span></div>
      </Panel>
      <Panel title="Конфиденциальность" code="P-03">
        <p className="p-4 text-sm text-muted-foreground">В этой версии загружаемые изображения не покидают ваше устройство. Ничего не отправляется на сервер или сторонним сервисам.</p>
      </Panel>
      <Panel title="Обработка данных" code="P-04">
        <p className="p-4 text-sm text-muted-foreground">Записи проверок и превью изображений хранятся в локальном хранилище этого браузера. Очистка данных сайта или удаление записей в истории проверок удаляет их безвозвратно.</p>
      </Panel>
      <Panel title="О приложении" code="P-05">
        <dl className="divide-y divide-border font-mono text-xs">
          {[["Версия", "0.1.0-бета"], ["Сборка", "Прототип / демо"], ["Модуль анализа", "Не подключён"]].map(([k, v]) => (
            <div key={k} className="flex justify-between px-4 py-2.5"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}
