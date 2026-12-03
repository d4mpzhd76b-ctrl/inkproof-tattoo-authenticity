import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { AnalysisDetail, AnalysisRow } from "./analysis-types";

export const BUCKET = "tattoo-originals";
const SIGNED_TTL = 600;

export async function hashToken(token: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(d), (x) => x.toString(16).padStart(2, "0")).join("");
}
/** Storage folder for one owner; a short prefix of the hash, never the token itself. */
export const ownerFolder = (hash: string) => hash.slice(0, 24);

type DbRow = {
  id: string; file_name: string; file_type: string; file_size: number; image_width: number | null; image_height: number | null;
  analysis_mode: string; status: string; result_classification: string | null; overall_confidence: number | null;
  created_at: string; completed_at: string | null; storage_path: string;
};
const COLS = "id,file_name,file_type,file_size,image_width,image_height,analysis_mode,status,result_classification,overall_confidence,created_at,completed_at,storage_path";

function toRow(r: DbRow, imageUrl: string | null): AnalysisRow {
  return {
    id: r.id, fileName: r.file_name, fileType: r.file_type, fileSize: Number(r.file_size), width: r.image_width, height: r.image_height,
    mode: r.analysis_mode === "deep" ? "deep" : "quick", status: r.status as AnalysisRow["status"],
    classification: r.result_classification as AnalysisRow["classification"],
    confidence: r.overall_confidence == null ? null : Number(r.overall_confidence),
    createdAt: Date.parse(r.created_at), completedAt: r.completed_at ? Date.parse(r.completed_at) : null, imageUrl,
  };
}

export async function listOwned(hash: string): Promise<AnalysisRow[]> {
  const { data, error } = await supabaseAdmin.from("analyses").select(COLS).eq("owner_token_hash", hash).order("created_at", { ascending: false }).limit(500);
  if (error) { console.error(error); throw new Error("Не удалось загрузить историю проверок"); }
  const rows = (data ?? []) as DbRow[];
  if (!rows.length) return [];
  const { data: urls } = await supabaseAdmin.storage.from(BUCKET).createSignedUrls(rows.map((r) => r.storage_path), SIGNED_TTL);
  const byPath = new Map((urls ?? []).map((u) => [u.path, u.signedUrl]));
  return rows.map((r) => toRow(r, byPath.get(r.storage_path) ?? null));
}

export async function getOwned(hash: string, id: string): Promise<AnalysisDetail | null> {
  const { data, error } = await supabaseAdmin.from("analyses").select(COLS).eq("id", id).eq("owner_token_hash", hash).maybeSingle();
  if (error) { console.error(error); throw new Error("Не удалось загрузить отчёт"); }
  if (!data) return null;
  const r = data as DbRow;
  const [{ data: signed }, { data: findings }, { data: meta }] = await Promise.all([
    supabaseAdmin.storage.from(BUCKET).createSignedUrl(r.storage_path, SIGNED_TTL),
    supabaseAdmin.from("analysis_findings").select("id,category,status,confidence,explanation,region_data").eq("analysis_id", id),
    supabaseAdmin.from("image_metadata").select("metadata_json,metadata_status").eq("analysis_id", id).maybeSingle(),
  ]);
  return {
    ...toRow(r, signed?.signedUrl ?? null),
    findings: (findings ?? []).map((f) => ({ id: f.id, category: f.category, status: f.status as AnalysisDetail["findings"][number]["status"], confidence: f.confidence == null ? null : Number(f.confidence), explanation: f.explanation, regionData: f.region_data ?? null })),
    metadata: meta ? { status: meta.metadata_status as "available" | "partial" | "missing", json: (meta.metadata_json ?? {}) as Record<string, unknown> } : null,
  };
}

/** Reads the first bytes of an uploaded object to check its real format. */
export async function readObjectHead(path: string): Promise<{ head: Uint8Array; size: number } | null> {
  const { data } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(path, 60);
  if (!data?.signedUrl) return null;
  const res = await fetch(data.signedUrl, { headers: { Range: "bytes=0-31" } });
  if (!res.ok) return null;
  const head = new Uint8Array(await res.arrayBuffer()).slice(0, 32);
  const range = res.headers.get("content-range");
  const size = range ? Number(range.split("/")[1]) : Number(res.headers.get("content-length") ?? 0);
  return { head, size };
}

export async function removeObject(path: string) {
  await supabaseAdmin.storage.from(BUCKET).remove([path]);
}
