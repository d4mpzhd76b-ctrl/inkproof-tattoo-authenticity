// @vitest-environment node
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";

const databaseUrl = process.env["SUPABASE_DB_URL"];
const sql = databaseUrl ? postgres(databaseUrl, { max: 1, connect_timeout: 10 }) : null;
const rollback = new Error("Rollback isolated security fixtures");

afterAll(async () => {
  if (sql) await sql.end({ timeout: 5 });
});

type Session = "owner" | "other" | "anon";

async function withSession(session: Session, check: (tx: postgres.TransactionSql, id: string) => Promise<void>) {
  if (!sql) throw new Error("SUPABASE_DB_URL is required for database security integration tests");
  const owner = randomUUID();
  const id = randomUUID();
  try {
    await sql.begin(async (tx) => {
      await tx`INSERT INTO public.analyses (id, user_id, owner_token_hash, file_name, storage_path, file_type, file_size, analysis_mode)
        VALUES (${id}, ${owner}, ${"a".repeat(64)}, 'security-test.png', ${`security-test/${id}.png`}, 'image/png', 68, 'quick')`;
      await tx`INSERT INTO public.analysis_findings (analysis_id, category) VALUES (${id}, 'security-test-not-evaluated')`;
      await tx`INSERT INTO public.image_metadata (analysis_id) VALUES (${id})`;
      if (session === "anon") {
        await tx.unsafe("SET LOCAL ROLE anon");
      } else {
        await tx`SELECT set_config('request.jwt.claim.sub', ${session === "owner" ? owner : randomUUID()}, true)`;
        await tx.unsafe("SET LOCAL ROLE authenticated");
      }
      await check(tx, id);
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

describe.skipIf(!databaseUrl)("real database owner isolation (rollback-only fixtures)", () => {
  it("owner can read their analysis", async () => {
    await withSession("owner", async (tx, id) => {
      const rows = await tx`SELECT id, status, result_classification, overall_confidence FROM public.analyses WHERE id = ${id}`;
      expect(rows).toHaveLength(1);
      expect(rows[0]?.["status"]).toBe("uploaded");
      expect(rows[0]?.["result_classification"]).toBeNull();
      expect(rows[0]?.["overall_confidence"]).toBeNull();
    });
  });

  it("another user cannot read the analysis", async () => {
    await withSession("other", async (tx, id) => {
      expect(await tx`SELECT id FROM public.analyses WHERE id = ${id}`).toHaveLength(0);
    });
  });

  for (const table of ["analysis_findings", "image_metadata"] as const) {
    it(`owner can read linked ${table}`, async () => {
      await withSession("owner", async (tx, id) => {
        expect(await tx`SELECT id FROM ${tx("public", table)} WHERE analysis_id = ${id}`).toHaveLength(1);
      });
    });
    it(`another user cannot read linked ${table}`, async () => {
      await withSession("other", async (tx, id) => {
        expect(await tx`SELECT id FROM ${tx("public", table)} WHERE analysis_id = ${id}`).toHaveLength(0);
      });
    });
  }

  it("anonymous access is denied", async () => {
    await expect(withSession("anon", async (tx, id) => {
      await tx`SELECT id FROM public.analyses WHERE id = ${id}`;
    })).rejects.toMatchObject({ code: "42501" });
  });

  it("owner cannot read the private capability hash", async () => {
    await expect(withSession("owner", async (tx, id) => {
      await tx`SELECT owner_token_hash FROM public.analyses WHERE id = ${id}`;
    })).rejects.toMatchObject({ code: "42501" });
  });

  it("owner cannot forge analysis results", async () => {
    await expect(withSession("owner", async (tx, id) => {
      await tx`UPDATE public.analyses SET status = 'completed' WHERE id = ${id}`;
    })).rejects.toMatchObject({ code: "42501" });
  });

  it("null user_id does not grant account access", async () => {
    if (!sql) throw new Error("Database connection required");
    try {
      await sql.begin(async (tx) => {
        const id = randomUUID();
        await tx`INSERT INTO public.analyses (id, owner_token_hash, file_name, storage_path, file_type, file_size, analysis_mode)
          VALUES (${id}, ${"b".repeat(64)}, 'security-test.png', ${`security-test/${id}.png`}, 'image/png', 68, 'quick')`;
        await tx`SELECT set_config('request.jwt.claim.sub', ${randomUUID()}, true)`;
        await tx.unsafe("SET LOCAL ROLE authenticated");
        expect(await tx`SELECT id FROM public.analyses WHERE id = ${id}`).toHaveLength(0);
        throw rollback;
      });
    } catch (error) {
      if (error !== rollback) throw error;
    }
  });

  it("rejects nonpositive image width", async () => {
    if (!sql) throw new Error("Database connection required");
    await expect(sql.begin(async (tx) => {
      await tx`INSERT INTO public.analyses (owner_token_hash, file_name, storage_path, file_type, file_size, analysis_mode, image_width)
        VALUES (${"c".repeat(64)}, 'security-test.png', ${`security-test/${randomUUID()}.png`}, 'image/png', 68, 'quick', 0)`;
      throw rollback;
    })).rejects.toMatchObject({ code: "23514", constraint_name: "analyses_image_width_positive" });
  });

  it("rejects nonpositive image height", async () => {
    if (!sql) throw new Error("Database connection required");
    await expect(sql.begin(async (tx) => {
      await tx`INSERT INTO public.analyses (owner_token_hash, file_name, storage_path, file_type, file_size, analysis_mode, image_height)
        VALUES (${"c".repeat(64)}, 'security-test.png', ${`security-test/${randomUUID()}.png`}, 'image/png', 68, 'quick', -1)`;
      throw rollback;
    })).rejects.toMatchObject({ code: "23514", constraint_name: "analyses_image_height_positive" });
  });

  it("metadata must be a JSON object", async () => {
    await expect(withSession("owner", async (tx, id) => {
      await tx.unsafe("RESET ROLE");
      await tx`UPDATE public.image_metadata SET metadata_json = '[]'::jsonb WHERE analysis_id = ${id}`;
    })).rejects.toMatchObject({ code: "23514", constraint_name: "image_metadata_json_object" });
  });
});