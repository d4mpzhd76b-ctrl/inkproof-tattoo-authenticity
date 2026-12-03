import { useSyncExternalStore } from "react";
import type { AnalysisStatus } from "./analysis-types";

export type Classification = "none" | "conventional" | "ai-enhancement" | "ai-manipulation";
export type ScanMode = "quick" | "deep";

export const CLASSIFICATIONS: { id: Classification; label: string; short: string; level: number }[] = [
  { id: "none", label: "Существенных признаков ИИ-манипуляции не обнаружено", short: "Признаков нет", level: 0 },
  { id: "conventional", label: "Возможна обычная ретушь", short: "Обычная ретушь", level: 1 },
  { id: "ai-enhancement", label: "Возможна обработка с помощью ИИ", short: "Обработка ИИ", level: 2 },
  { id: "ai-manipulation", label: "Выраженные признаки ИИ-манипуляции", short: "Явные признаки ИИ", level: 3 },
];

export interface AnalysisRecord {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  lastModified: number | null;
  createdAt: number;
  mode: ScanMode;
  /** null = engine not connected, no result produced */
  classification: Classification | null;
  isSample: boolean;
  imageUrl: string | null;
  /** Set only for real checks stored in Lovable Cloud. */
  status?: AnalysisStatus;
}

const KEY = "ta.analyses.v1";
const DAY = 86_400_000;
const BASE = Date.UTC(2026, 10, 28, 14, 0);

const SAMPLES: AnalysisRecord[] = [
  { id: "sample-1", fileName: "forearm_blackwork_01.jpg", fileType: "image/jpeg", fileSize: 2_431_112, width: 3024, height: 4032, lastModified: null, createdAt: BASE, mode: "deep", classification: "none", isSample: true, imageUrl: null },
  { id: "sample-2", fileName: "backpiece_irezumi_final.png", fileType: "image/png", fileSize: 6_102_554, width: 2400, height: 3600, lastModified: null, createdAt: BASE - DAY, mode: "quick", classification: "conventional", isSample: true, imageUrl: null },
  { id: "sample-3", fileName: "fineline_rose_healed.webp", fileType: "image/webp", fileSize: 812_330, width: 1600, height: 2000, lastModified: null, createdAt: BASE - 3 * DAY, mode: "deep", classification: "ai-enhancement", isSample: true, imageUrl: null },
  { id: "sample-4", fileName: "portfolio_geometric_sleeve.jpg", fileType: "image/jpeg", fileSize: 3_904_001, width: 4000, height: 3000, lastModified: null, createdAt: BASE - 6 * DAY, mode: "deep", classification: "ai-manipulation", isSample: true, imageUrl: null },
];

let records: AnalysisRecord[] = SAMPLES;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(records));
  } catch {
    // Quota exceeded (large images): keep records but drop image data.
    try {
      localStorage.setItem(KEY, JSON.stringify(records.map((r) => ({ ...r, imageUrl: null }))));
    } catch {
      /* storage unavailable */
    }
  }
}

export function hydrateStore() {
  if (hydrated) return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      records = JSON.parse(raw) as AnalysisRecord[];
      emit();
    }
  } catch {
    /* ignore */
  }
}

export function addRecord(r: AnalysisRecord) {
  records = [r, ...records];
  persist();
  emit();
}
export function deleteRecord(id: string) {
  records = records.filter((r) => r.id !== id);
  persist();
  emit();
}
export function restoreSamples() {
  records = [...records.filter((r) => !r.isSample), ...SAMPLES];
  persist();
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export function useRecords() {
  return useSyncExternalStore(subscribe, () => records, () => SAMPLES);
}
export function useRecord(id: string) {
  return useRecords().find((r) => r.id === id);
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} Б`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} КБ`;
  return `${(n / 1024 / 1024).toFixed(2)} МБ`;
}
export function formatDate(t: number) {
  return new Date(t).toLocaleString("ru-RU", { timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " UTC";
}
export const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

/** Hands a file picked on the dashboard over to the New Analysis page. */
let pendingFile: File | null = null;
export function setPendingFile(f: File) {
  pendingFile = f;
}
export function takePendingFile() {
  const f = pendingFile;
  pendingFile = null;
  return f;
}
