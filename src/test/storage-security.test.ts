// @vitest-environment node
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env["SUPABASE_URL"];
const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
const databaseUrl = process.env["SUPABASE_DB_URL"];
const available = Boolean(url && key && databaseUrl);
const sql = databaseUrl ? postgres(databaseUrl, { max: 1, connect_timeout: 10 }) : null;
const admin = url && key ? createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith("sb_") && headers.get("authorization") === `Bearer ${key}`) headers.delete("authorization");
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  } },
}) : null;
const path = `security-test/${randomUUID()}.png`;
const rollback = new Error("Rollback storage ownership fixture");
let uploaded = false;

beforeAll(async () => {
  if (!available || !admin) return;
  // A one-pixel PNG, not a photograph of a person. Uploaded and removed via Storage API.
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=", "base64");
  const { error } = await admin.storage.from("tattoo-originals").upload(path, png, { contentType: "image/png", upsert: false });
  if (error) throw new Error("Unable to upload isolated storage test fixture");
  uploaded = true;
});

afterAll(async () => {
  try {
    if (uploaded && admin) {
      const { error } = await admin.storage.from("tattoo-originals").remove([path]);
      if (error) throw new Error("Unable to remove isolated storage test fixture");
    }
  } finally {
    if (sql) await sql.end({ timeout: 5 });
  }
});

async function readAs(identity: "owner" | "other" | "anon") {
  if (!sql) throw new Error("Database test connection required");
  const owner = randomUUID();
  let count = -1;
  try {
    await sql.begin(async (tx) => {
      await tx`INSERT INTO public.analyses (user_id, owner_token_hash, file_name, storage_path, file_type, file_size, analysis_mode)
        VALUES (${owner}, ${"d".repeat(64)}, 'security-test.png', ${path}, 'image/png', 68, 'quick')`;
      if (identity === "anon") {
        await tx.unsafe("SET LOCAL ROLE anon");
      } else {
        await tx`SELECT set_config('request.jwt.claim.sub', ${identity === "owner" ? owner : randomUUID()}, true)`;
        await tx.unsafe("SET LOCAL ROLE authenticated");
      }
      const rows = await tx`SELECT id FROM storage.objects WHERE bucket_id = 'tattoo-originals' AND name = ${path}`;
      count = rows.length;
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
  return count;
}

describe.skipIf(!available)("private tattoo originals", () => {
  it("keeps the existing bucket private with a 25 MB limit and supported MIME types", async () => {
    if (!admin) throw new Error("Storage test client required");
    const { data, error } = await admin.storage.getBucket("tattoo-originals");
    expect(error).toBeNull();
    expect(data?.public).toBe(false);
    expect(Number(data?.file_size_limit)).toBe(26214400);
    expect(data?.allowed_mime_types?.sort()).toEqual(["image/jpeg", "image/png", "image/webp"]);
  });
  it("owner can read the exactly linked original", async () => expect(await readAs("owner")).toBe(1));
  it("another user cannot read that original", async () => expect(await readAs("other")).toBe(0));
  it("anonymous access cannot read that original", async () => expect(await readAs("anon")).toBe(0));
});