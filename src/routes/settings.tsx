import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader, Panel } from "@/components/ta/parts";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Tattoo Authenticity" },
      { name: "description", content: "Interface, language, privacy and data handling settings." },
      { property: "og:title", content: "Settings — Tattoo Authenticity" },
      { property: "og:description", content: "Interface, language, privacy and data handling settings." },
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
      <PageHeader title="Settings" />
      <Panel title="Interface Theme" code="P-01">
        <div className="flex gap-2 p-4">
          {(["dark", "light"] as const).map((t) => (
            <button key={t} aria-pressed={theme === t} onClick={() => apply(t)} className={cn("border px-4 py-2 font-mono text-xs uppercase tracking-wider", theme === t ? "border-primary text-primary" : "border-border text-muted-foreground")}>{t === "dark" ? "Forensic dark" : "Lab light"}</button>
          ))}
        </div>
      </Panel>
      <Panel title="Language" code="P-02">
        <div className="flex items-center justify-between p-4 text-sm"><span>English</span><span className="font-mono text-[10px] uppercase text-muted-foreground">More languages planned</span></div>
      </Panel>
      <Panel title="Privacy" code="P-03">
        <p className="p-4 text-sm text-muted-foreground">Images you upload never leave your device in this build. Nothing is sent to a server or third-party service.</p>
      </Panel>
      <Panel title="Data Handling" code="P-04">
        <p className="p-4 text-sm text-muted-foreground">Analysis records and image previews are kept in this browser's local storage. Clearing site data or deleting records in History removes them permanently.</p>
      </Panel>
      <Panel title="Application" code="P-05">
        <dl className="divide-y divide-border font-mono text-xs">
          {[["Version", "0.1.0-beta"], ["Build", "Prototype / demo"], ["Analysis engine", "Not connected"]].map(([k, v]) => (
            <div key={k} className="flex justify-between px-4 py-2.5"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}
