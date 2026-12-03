import { createFileRoute } from "@tanstack/react-router";
import { Box, Database, Fingerprint, Layers, Sun, Waves } from "lucide-react";
import { PageHeader } from "@/components/ta/parts";

export const Route = createFileRoute("/methodology")({
  head: () => ({
    meta: [
      { title: "Methodology — Tattoo Authenticity" },
      { name: "description", content: "What Tattoo Authenticity examines: skin texture, tattoo-to-skin interaction, detail, geometry, lighting and metadata." },
      { property: "og:title", content: "Methodology — Tattoo Authenticity" },
      { property: "og:description", content: "The signals used to examine tattoo photographs for digital alteration." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Methodology,
});

const SECTIONS = [
  { icon: Waves, t: "Skin Texture", d: "Looks for unnatural smoothing, repeated textures and loss of natural skin detail." },
  { icon: Layers, t: "Tattoo-to-Skin Interaction", d: "Examines whether the tattoo appears to follow the body's surface and anatomy." },
  { icon: Fingerprint, t: "Detail Consistency", d: "Looks for implausible micro-details, inconsistent lines and excessive sharpness." },
  { icon: Box, t: "Geometry and Repetition", d: "Examines symmetry, repeating patterns and structural inconsistencies." },
  { icon: Sun, t: "Lighting and Shadows", d: "Looks for unnatural black density, inconsistent lighting and suspicious gradients." },
  { icon: Database, t: "Metadata", d: "Examines available image metadata and provenance information." },
];

function Methodology() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Methodology" sub="The signals Tattoo Authenticity examines to assess whether a real tattoo's appearance was digitally changed." />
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
        <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-warning">Important</h2>
        <p className="mt-2 text-sm">No single indicator proves that an image has been manipulated. Results must be interpreted as a combination of signals. Missing metadata does not prove AI manipulation.</p>
      </aside>
    </div>
  );
}
