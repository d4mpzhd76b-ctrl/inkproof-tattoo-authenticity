/**
 * Client for the future Python/FastAPI analysis engine. Contract only: nothing here produces results.
 * Base URL comes from VITE_ANALYSIS_API_URL; when unset, every call returns { connected: false }.
 */
import type { AnalysisStatus, FindingStatus } from "./analysis-types";

export interface SubmitAnalysisRequest { analysis_id: string }
export interface AnalysisStatusResponse { analysis_id: string; status: AnalysisStatus; progress?: number | null; error?: string | null }
export interface AnalysisFinding { category: string; status: FindingStatus; confidence: number | null; explanation: string; region_data: unknown | null }
export interface AnalysisResultResponse {
  analysis_id: string;
  status: AnalysisStatus;
  classification: "none" | "conventional" | "ai-enhancement" | "ai-manipulation" | null;
  confidence: number | null;
  findings: AnalysisFinding[];
  heatmap: { url: string; width: number; height: number } | null;
  metadata: Record<string, unknown>;
  limitations: string[];
}
export interface CancelAnalysisResponse { analysis_id: string; cancelled: boolean }

export type ApiResult<T> = { connected: false } | { connected: true; ok: true; data: T } | { connected: true; ok: false; error: string };

export function analysisApiBaseUrl(): string | null {
  const v = (import.meta.env["VITE_ANALYSIS_API_URL"] as string | undefined)?.trim();
  return v ? v.replace(/\/+$/, "") : null;
}
export const isAnalysisApiConnected = () => analysisApiBaseUrl() !== null;

async function call<T>(method: "GET" | "POST" | "DELETE", path: string, body?: unknown): Promise<ApiResult<T>> {
  const base = analysisApiBaseUrl();
  if (!base) return { connected: false };
  try {
    const res = await fetch(`${base}${path}`, { method, headers: body ? { "content-type": "application/json" } : {}, ...(body ? { body: JSON.stringify(body) } : {}) });
    if (!res.ok) return { connected: true, ok: false, error: `Сервер анализа вернул ошибку ${res.status}` };
    return { connected: true, ok: true, data: (await res.json()) as T };
  } catch {
    return { connected: true, ok: false, error: "Сервер анализа недоступен" };
  }
}

const enc = encodeURIComponent;
export const submitAnalysis = (analysisId: string) => call<AnalysisStatusResponse>("POST", "/analyses", { analysis_id: analysisId } satisfies SubmitAnalysisRequest);
export const getAnalysisStatus = (analysisId: string) => call<AnalysisStatusResponse>("GET", `/analyses/${enc(analysisId)}/status`);
export const getAnalysisResult = (analysisId: string) => call<AnalysisResultResponse>("GET", `/analyses/${enc(analysisId)}/result`);
export const cancelAnalysis = (analysisId: string) => call<CancelAnalysisResponse>("DELETE", `/analyses/${enc(analysisId)}`);
