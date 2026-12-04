import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";
import { ALLOWED_MIME, EXT_BY_MIIME, MAX_FILE_BYTES, checkStoredImage, type ImageMime } from "./file-validation";

const token = z.string().min(32).max(128).regex(/^[a-z0-9]+$/);
const mime = z.enum(ALLOWED_MIME as [ImageMime, ...ImageMime[]]);

/** Step 1: reserve a unique private storage path and a one-time signed upload URL. */
export const prepareUpload = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token, fileType: mime, fileSize: z.number().int().positive().max(MAX_FILE_BYTES) }).parse(d))
  .handler(async ({ data }) => {
    const { BUCKET, hashToken, ownerFolder } = await import("./analyses.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const hash = await hashToken(data.token);
    const path = `${ownerFolder(hash)}/${crypto.randomUUID()}.${EXT_BY_MIME[data.fileType]}`;
    const { data: up, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !up) { console.error(error); throw new Error("Не удалось подготовить загрузку. Попробуйте ещё раз."); }
    return { path, uploadUrl: up.signedUrl };
  });

/** Step 2: after upload, verify the stored file and create the analysis record (status uploaded). */
export const registerAnalysis = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    token, path: z.string().max(200), fileName: z.string().min(1).max(255), fileType: mime,
    fileSize: z.number().int().positive().max(MAX_FILE_BYTES),
    width: z.number().int().positive().max(100000).nullable(), height: z.number().int().positive().max(100000).nullable(),
    lastModified: z.number().nullable(), mode: z.enum(["quick", "deep"]),
  }).parse(d))
  .handler(async ({ data }) => {
    const { hashToken, ownerFolder, readObjectHead, removeObject } = await import("./analyses.server");
    const hash = await hashToken(data.token);
    if (!data.path.startsWith(`${ownerFolder(hash)}/`) || data.path.includes("..")) throw new Error("Недопустимый путь файла");
    const obj = await readObjectHead(data.path);
    if (!obj) throw new Error("Файл не найден в хранилище. Загрузите его ещё раз.");
    const problem = checkImage(data.fileType, obj.size || data.fileSize, obj.head);
    if (problem) { await removeObject(data.path); throw new Error(problem); }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("analyses").insert({
      owner_token_hash: hash, user_id: null, file_name: data.fileName, storage_path: data.path, file_type: data.fileType,
      file_size: obj.size || data.fileSize, image_width: data.width, image_height: data.height, analysis_mode: data.mode, status: "uploaded",
    }).select("id").single();
    if (error || !row) { console.error(error); await removeObject(data.path); throw new Error("Не удалось сохранить запись проверки."); }
    const metadata = { format: data.fileType, file_size: obj.size || data.fileSize, width: data.width, height: data.height, last_modified: data.lastModified ? new Date(data.lastModified).toISOString() : null };
    await supabaseAdmin.from("image_metadata").insert({ analysis_id: row.id, metadata_json: metadata, metadata_status: data.width ? "partial" : "missing" });
    return { id: row.id };
  });

export const listAnalyses = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token }).parse(d))
  .handler(async ({ data }) => {
    const { listOwned, hashToken } = await import("./analyses.server");
    return listOwned(await hashToken(data.token));
  });

export const getAnalysis = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token, id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { getOwned, hashToken } = await import("./analyses.server");
    const analysis = await getOwned(await hashToken(data.token), data.id);
    if (!analysis) return null;
    // These fields come from database JSON columns, not arbitrary runtime objects.
    return {
      ...analysis,
      findings: analysis.findings.map((finding) => ({ ...finding, regionData: finding.regionData as Json })),
      metadata: analysis.metadata ? { ...analysis.metadata, json: analysis.metadata.json as Record<string, Json> } : null,
    };
  });

/** Deletes the original photo and every result linked to the check. */
export const deleteAnalysis = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token, id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { BUCKET, hashToken } = await import("./analyses.server");
    const hash = await hashToken(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("analyses").select("storage_path").eq("id", data.id).eq("owner_token_hash", hash).maybeSingle();
    if (!row) throw new Error("Проверка не найдена");
    const { error: se } = await supabaseAdmin.storage.from(BUCKET).remove([row.storage_path]);
    if (se) { console.error(se); throw new Error("Не удалось удалить фотографию."); }
    const { error } = await supabaseAdmin.from("analyses").delete().eq("id", data.id).eq("owner_token_hash", hash);
    if (error) { console.error(error); throw new Error("Не удалось удалить запись."); }
    return { ok: true };
  });
