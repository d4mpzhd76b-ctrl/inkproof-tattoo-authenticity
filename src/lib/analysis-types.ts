export type AnalysisStatus = "uploaded" | "queued" | "processing" | "completed" | "failed";
export type FindingStatus = "not_evaluated" | "normal" | "suspicious" | "inconclusive";
export type MetadataStatus = "available" | "partial" | "missing";

export interface AnalysisRow {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  mode: "quick" | "deep";
  status: AnalysisStatus;
  classification: "none" | "conventional" | "ai-enhancement" | "ai-manipulation" | null;
  confidence: number | null;
  createdAt: number;
  completedAt: number | null;
  imageUrl: string | null;
}
export interface FindingRow { id: string; category: string; status: FindingStatus; confidence: number | null; explanation: string | null; regionData: unknown }
export interface AnalysisDetail extends AnalysisRow {
  findings: FindingRow[];
  metadata: { status: MetadataStatus; json: Record<string, unknown> } | null;
}

export const STATUS_LABEL: Record<AnalysisStatus, string> = {
  uploaded: "Загружено",
  queued: "В очереди",
  processing: "Обрабатывается",
  completed: "Завершено",
  failed: "Ошибка",
};
