import { ImageOff, Upload } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ACCEPTED, CLASSIFICATIONS, type Classification } from "@/lib/analysis-store";

export function Panel({ title, code, action, children, className }: { title?: string; code?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("border border-border bg-card", className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            {code && <span className="font-mono text-[10px] text-primary">{code}</span>}
            <h2 className="truncate text-xs font-semibold uppercase tracking-[0.14em]">{title}</h2>
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function DemoTag({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 border border-warning/50 bg-warning/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-warning", className)}>
      <span className="size-1.5 bg-warning" /> Демо
    </span>
  );
}

const toneByLevel = ["text-success border-success/40 bg-success/10", "text-primary border-primary/40 bg-primary/10", "text-warning border-warning/40 bg-warning/10", "text-destructive border-destructive/40 bg-destructive/10"];

export function ClassBadge({ value }: { value: Classification | null }) {
  const c = CLASSIFICATIONS.find((x) => x.id === value);
  if (!c) return <span className="inline-flex border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Не оценено</span>;
  return <span className={cn("inline-flex border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider", toneByLevel[c.level])}>{c.short}</span>;
}

export function Thumb({ url, className }: { url: string | null; className?: string }) {
  return (
    <div className={cn("relative grid shrink-0 place-items-center overflow-hidden border border-border bg-muted bg-grid", className)}>
      {url ? <img src={url} alt="" className="size-full object-cover" /> : <ImageOff className="size-4 text-muted-foreground" />}
    </div>
  );
}

export function Dropzone({ onFile, compact, label }: { onFile: (f: File) => void; compact?: boolean; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const take = (f: File | undefined) => {
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) return setError(`Неподдерживаемый формат «${f.type || f.name}». Используйте JPG, PNG или WEBP.`);
    if (f.size > 25 * 1024 * 1024) return setError("Размер файла превышает 25 МБ.");
    setError(null);
    onFile(f);
  };
  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
        className={cn("relative flex flex-col items-center justify-center gap-3 border border-dashed bg-grid px-6 text-center transition-colors", compact ? "py-10" : "py-16", over ? "border-primary bg-accent/40" : "border-border")}
        data-testid="dropzone"
      >
        <div className="grid size-11 place-items-center border border-primary/50 text-primary glow"><Upload className="size-5" /></div>
        <p className="text-sm font-medium">{label ?? "Перетащите сюда фотографию татуировки"}</p>
        <p className="font-mono text-[11px] text-muted-foreground">JPG · JPEG · PNG · WEBP — до 25 МБ</p>
        <button type="button" onClick={() => input.current?.click()} className="border border-primary/60 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-primary hover:bg-primary hover:text-primary-foreground">Выбрать файл</button>
        <input ref={input} type="file" accept=".jpg,.jpeg,.png,.webp" aria-label="Выбрать файл изображения" className="hidden" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {error && <p role="alert" className="mt-2 border border-destructive/40 bg-destructive/10 px-3 py-2 font-mono text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export const btnPrimary = "inline-flex items-center gap-2 bg-primary px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary-foreground glow hover:bg-primary/90 disabled:opacity-40 disabled:shadow-none";
export const btnGhost = "inline-flex items-center gap-2 border border-border px-4 py-2 font-mono text-xs uppercase tracking-wider hover:border-primary/60 hover:text-primary";
