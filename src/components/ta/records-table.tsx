import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { formatDate, type AnalysisRecord } from "@/lib/analysis-store";
import { STATUS_LABEL } from "@/lib/analysis-types";
import { ClassBadge, DemoTag, Thumb } from "./parts";

export function RecordsTable({ rows, onDelete }: { rows: AnalysisRecord[]; onDelete?: (r: AnalysisRecord) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] whitespace-nowrap text-sm">
        <thead>
          <tr className="border-b border-border text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <th className="px-4 py-2 font-normal">Снимок</th><th className="px-4 py-2 font-normal">Файл</th><th className="px-4 py-2 font-normal">Дата</th>
            <th className="px-4 py-2 font-normal">Статус</th><th className="px-4 py-2 font-normal">Классификация</th><th className="px-4 py-2 text-right font-normal">Действие</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-border/60 last:border-0 hover:bg-accent/30">
              <td className="px-4 py-2.5"><Thumb url={r.imageUrl} className="size-10" /></td>
              <td className="px-4 py-2.5"><div className="font-mono text-xs">{r.fileName}</div>{r.isSample && <DemoTag className="mt-1" />}</td>
              <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{formatDate(r.createdAt)}</td>
              <td className="px-4 py-2.5 font-mono text-[11px] uppercase text-muted-foreground">{r.status ? STATUS_LABEL[r.status] : r.isSample ? "Пример" : "Демо-запуск"} · {r.mode === "deep" ? "глубокий" : "быстрый"}</td>
              <td className="px-4 py-2.5"><ClassBadge value={r.classification} /></td>
              <td className="px-4 py-2.5">
                <div className="flex items-center justify-end gap-2">
                  <Link to="/reports/$id" params={{ id: r.id }} className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-primary hover:underline">Открыть отчёт <ArrowUpRight className="size-3" /></Link>
                  {onDelete && <button aria-label={`Удалить ${r.fileName}`} onClick={() => onDelete(r)} className="p-1 text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /></button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
