import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, FileWarning, Printer } from "lucide-react";
import { useState } from "react";
import { CLASSIFICATIONS, formatBytes, formatDate, useRecord } from "@/lib/analysis-store";
import { ClassBadge, PageHeader, Panel, Thumb, btnGhost, btnPrimary } from "@/components/ta/parts";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reports/$id")({
  head: () => ({
    meta: [
      { title: "Image Analysis Report — Tattoo Authenticity" },
      { name: "description", content: "Forensic image integrity report for a tattoo photograph." },
      { property: "og:title", content: "Image Analysis Report — Tattoo Authenticity" },
      { property: "og:description", content: "Forensic image integrity report for a tattoo photograph." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Report,
});

const INDICATORS = [
  { name: "Skin Texture Integrity", what: "Checks for unnatural smoothing, repeated textures and loss of natural pore and fine-line detail around the tattoo." },
  { name: "Tattoo Detail Consistency", what: "Compares line weight, micro-detail plausibility and sharpness against the surrounding photograph." },
  { name: "Geometry and Repetition", what: "Looks for implausibly perfect symmetry, cloned motifs and structural breaks in patterns." },
  { name: "Lighting and Shadows", what: "Evaluates black density, highlight direction and gradients relative to the scene lighting." },
  { name: "Anatomical Consistency", what: "Tests whether the design follows the curvature, folds and stretch of the body surface." },
  { name: "Image Metadata", what: "Reviews EXIF, software tags and provenance data (e.g. C2PA) when present." },
];

function Indicator({ name, what }: { name: string; what: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-accent/30">
        <span className="size-2 shrink-0 border border-muted-foreground" />
        <span className="min-w-0 flex-1 text-sm font-medium">{name}</span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Not evaluated</span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-2 px-4 pb-4 pl-9 text-sm text-muted-foreground">
          <p>{what}</p>
          <p className="font-mono text-xs">STATUS: engine not connected — no measurement was taken for this indicator.</p>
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
        <h1 className="mt-3 text-lg font-semibold">Report not found</h1>
        <p className="mt-1 text-sm text-muted-foreground">This report may have been deleted from local history.</p>
        <Link to="/history" className={cn(btnGhost, "mt-5")}>Open history</Link>
      </div>
    );
  }
  const ext = r.fileName.split(".").pop()?.toUpperCase() ?? "—";
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 border border-warning/50 bg-warning/10 px-4 py-2.5 text-center font-mono text-xs font-semibold tracking-widest text-warning">
        DEMO REPORT — NOT A REAL FORENSIC ANALYSIS
      </div>
      <PageHeader title="Image Analysis Report" sub={`Report ID ${r.id.toUpperCase()}`} actions={
        <div className="no-print flex gap-2">
          <Link to="/" className={btnGhost}>Back to Dashboard</Link>
          <button onClick={() => window.print()} className={btnPrimary}><Printer className="size-4" />Export Report</button>
        </div>
      } />
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Panel title="Specimen" code="F-00">
            <Thumb url={r.imageUrl} className="aspect-[4/5] w-full border-0" />
            <dl className="divide-y divide-border border-t border-border font-mono text-xs">
              {[["File", r.fileName], ["Mode", r.mode === "deep" ? "Deep Scan" : "Quick Scan"], ["Date", formatDate(r.createdAt)], ["Status", r.isSample ? "Sample record" : "Demo · engine offline"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 px-4 py-2"><dt className="text-muted-foreground">{k}</dt><dd className="truncate text-right">{v}</dd></div>
              ))}
            </dl>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Result Classification" code="C-00">
            <div className="p-4">
              <div className="grid gap-1.5 sm:grid-cols-4">
                {CLASSIFICATIONS.map((c) => {
                  const active = c.id === r.classification;
                  return (
                    <div key={c.id} className={cn("border p-3", active ? "border-primary bg-accent/40 glow" : "border-border opacity-60")}>
                      <div className="font-mono text-[10px] text-muted-foreground">LEVEL {c.level}</div>
                      <div className="mt-1 text-xs leading-snug">{c.label}</div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                Current: <ClassBadge value={r.classification} />
                {r.isSample ? "Illustrative sample label for interface demonstration only." : "No classification — the analysis engine has not been connected."}
              </p>
            </div>
          </Panel>
          <Panel title="Overall Assessment" code="A">
            <div className="space-y-2 p-4 text-sm text-muted-foreground">
              <p>This report was produced in demonstration mode. No pixel-level, statistical or metadata analysis has been performed, so no conclusion about this photograph can be drawn from it.</p>
              <p>When connected, the engine will distinguish between an original photograph, conventional retouching, AI-assisted enhancement and AI-based manipulation of the tattoo itself — always as a set of signals, never as proof.</p>
            </div>
          </Panel>
          <Panel title="Analysis Indicators" code="B">{INDICATORS.map((i) => <Indicator key={i.name} {...i} />)}</Panel>
          <Panel title="Suspicious Areas" code="C">
            <div className="grid gap-px bg-border sm:grid-cols-2">
              <figure className="bg-card p-3"><figcaption className="mb-2 font-mono text-[10px] uppercase text-muted-foreground">Original</figcaption><Thumb url={r.imageUrl} className="aspect-square w-full" /></figure>
              <figure className="bg-card p-3">
                <figcaption className="mb-2 font-mono text-[10px] uppercase text-muted-foreground">Analysis overlay · heatmap</figcaption>
                <div className="relative grid aspect-square w-full place-items-center border border-dashed border-border bg-grid p-6 text-center">
                  <div>
                    <div className="mx-auto mb-3 h-2 w-32 bg-linear-to-r from-success/40 via-warning/40 to-destructive/40" />
                    <p className="font-mono text-xs text-muted-foreground">Heatmap placeholder</p>
                    <p className="mt-1 text-xs text-muted-foreground">No regions have been flagged. Overlay will render once the engine is integrated.</p>
                  </div>
                </div>
              </figure>
            </div>
          </Panel>
          <Panel title="Technical Details" code="D">
            <dl className="grid font-mono text-xs sm:grid-cols-2">
              {[["File format", `${ext} (${r.fileType})`], ["Dimensions", r.width ? `${r.width} × ${r.height} px` : "Unknown"], ["File size", formatBytes(r.fileSize)], ["Last modified", r.lastModified ? formatDate(r.lastModified) : "Not available"], ["Embedded metadata", "Not parsed in this build"], ["Analysis engine", "NOT CONNECTED"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-border px-4 py-2.5 sm:odd:border-r"><dt className="text-muted-foreground">{k}</dt><dd className={cn("text-right", v === "NOT CONNECTED" && "text-warning")}>{v}</dd></div>
              ))}
            </dl>
          </Panel>
          <Panel title="Conclusion" code="E">
            <p className="p-4 text-sm">Automated analysis cannot establish proof of manipulation on its own. Any future result must be weighed together with the original files, the artist's process documentation and expert review. A score alone is never grounds for accusing a tattoo artist of deception.</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
