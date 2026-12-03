import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, RefreshCw, ScanLine, Trash2, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { addRecord, formatBytes, takePendingFile, type ScanMode } from "@/lib/analysis-store";
import { Dropzone, PageHeader, Panel, btnGhost, btnPrimary } from "@/components/ta/parts";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/analysis/new")({
  head: () => ({
    meta: [
      { title: "New Image Analysis — Tattoo Authenticity" },
      { name: "description", content: "Upload a tattoo photograph to examine possible signs of AI enhancement or digital manipulation." },
      { property: "og:title", content: "New Image Analysis — Tattoo Authenticity" },
      { property: "og:description", content: "Upload a tattoo photograph to examine possible signs of AI enhancement." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewAnalysis,
});

interface Selected { file: File; url: string; width: number | null; height: number | null }

function readFile(file: File): Promise<Selected> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(new Error("Could not read file"));
    fr.onload = () => {
      const url = String(fr.result);
      const img = new Image();
      img.onload = () => resolve({ file, url, width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => reject(new Error("File is not a decodable image"));
      img.src = url;
    };
    fr.readAsDataURL(file);
  });
}

const MODES: { id: ScanMode; title: string; icon: typeof Zap; desc: string; eta: string }[] = [
  { id: "quick", title: "Quick Scan", icon: Zap, desc: "A fast overview of potential manipulation indicators.", eta: "~10 s" },
  { id: "deep", title: "Deep Scan", icon: ScanLine, desc: "A more detailed examination of image characteristics.", eta: "~1–2 min" },
];

function NewAnalysis() {
  const navigate = useNavigate();
  const [sel, setSel] = useState<Selected | null>(null);
  const [mode, setMode] = useState<ScanMode>("quick");
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  const pick = (f: File) => readFile(f).then((s) => { setSel(s); setError(null); }, (e: Error) => setError(e.message));
  useEffect(() => { const f = takePendingFile(); if (f) void pick(f); }, []);

  const start = () => {
    if (!sel) return;
    setRunning(true);
    const id = `a-${Date.now().toString(36)}`;
    setTimeout(() => {
      addRecord({ id, fileName: sel.file.name, fileType: sel.file.type, fileSize: sel.file.size, width: sel.width, height: sel.height, lastModified: sel.file.lastModified, createdAt: Date.now(), mode, classification: null, isSample: false, imageUrl: sel.url });
      void navigate({ to: "/reports/$id", params: { id } });
    }, 1400);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="New Image Analysis" sub="Upload a tattoo photograph to examine possible signs of AI enhancement or digital manipulation." />
      <div className="mb-6 flex items-start gap-3 border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
        <p><span className="font-semibold text-warning">Demonstration build.</span> The analysis engine is not connected yet. Running a scan produces a demo report with no findings or scores.</p>
      </div>
      {error && <p role="alert" className="mb-4 border border-destructive/40 bg-destructive/10 px-3 py-2 font-mono text-xs text-destructive">{error}</p>}
      {!sel ? (
        <Panel title="Source Image" code="U-01"><div className="p-4"><Dropzone onFile={(f) => void pick(f)} /></div></Panel>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Panel title="Source Image" code="U-01" action={
            <div className="flex gap-3">
              <label className="flex cursor-pointer items-center gap-1 font-mono text-[11px] uppercase text-primary hover:underline">
                <RefreshCw className="size-3" />Replace
                <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" aria-label="Replace image" onChange={(e) => { const f = e.target.files?.[0]; if (f) void pick(f); e.target.value = ""; }} />
              </label>
              <button onClick={() => setSel(null)} className="flex items-center gap-1 font-mono text-[11px] uppercase text-destructive hover:underline"><Trash2 className="size-3" />Remove</button>
            </div>
          }>
            <div className="relative grid place-items-center bg-muted/40 bg-grid p-4">
              <img src={sel.url} alt="Selected tattoo photograph" className="max-h-[480px] w-auto object-contain" />
              {running && <div className="pointer-events-none absolute inset-x-4 inset-y-4 overflow-hidden"><div className="animate-scan absolute inset-x-0 h-0.5 bg-primary glow" /></div>}
            </div>
            <dl className="grid grid-cols-3 border-t border-border font-mono text-xs">
              {[["File", sel.file.name], ["Size", formatBytes(sel.file.size)], ["Dimensions", sel.width ? `${sel.width}×${sel.height}` : "—"]].map(([k, v]) => (
                <div key={k} className="min-w-0 border-r border-border px-4 py-2.5 last:border-0"><dt className="text-[10px] uppercase text-muted-foreground">{k}</dt><dd className="truncate">{v}</dd></div>
              ))}
            </dl>
          </Panel>
          <div className="space-y-4">
            <Panel title="Analysis Mode" code="M-01">
              <div role="radiogroup" className="space-y-2 p-3">
                {MODES.map((m) => (
                  <button key={m.id} role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)} className={cn("w-full border p-3 text-left transition-colors", mode === m.id ? "border-primary bg-accent/40" : "border-border hover:border-primary/40")}>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider"><m.icon className="size-4 text-primary" />{m.title}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{m.eta}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">{m.desc}</p>
                  </button>
                ))}
              </div>
            </Panel>
            <button onClick={start} disabled={running} className={cn(btnPrimary, "w-full justify-center py-3")}>{running ? "Preparing demo report…" : "Start Analysis"}</button>
            <button onClick={() => setSel(null)} className={cn(btnGhost, "w-full justify-center")}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
