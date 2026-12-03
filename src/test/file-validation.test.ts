import { describe, expect, it } from "vitest";
import { MAX_FILE_BYTES, checkImage, detectImageType } from "@/lib/file-validation";

const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");

describe("image validation", () => {
  it("detects real formats", () => {
    expect(detectImageType(jpg)).toBe("image/jpeg");
    expect(detectImageType(png)).toBe("image/png");
    expect(detectImageType(webp)).toBe("image/webp");
    expect(detectImageType(new TextEncoder().encode("GIF89a"))).toBeNull();
  });
  it("rejects files over 25 MB", () => expect(checkImage("image/jpeg", MAX_FILE_BYTES + 1, jpg)).not.toBeNull());
  it("accepts exactly 25 MB", () => expect(checkImage("image/jpeg", MAX_FILE_BYTES, jpg)).toBeNull());
  it("rejects unsupported MIME", () => expect(checkImage("image/gif", 10, jpg)).not.toBeNull());
  it("rejects content that does not match declared type", () => expect(checkImage("image/png", 10, jpg)).not.toBeNull());
});
