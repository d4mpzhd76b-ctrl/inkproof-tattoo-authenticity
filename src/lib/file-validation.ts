export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export type ImageMime = "image/jpeg" | "image/png" | "image/webp";
export const ALLOWED_MIME: ImageMime[] = ["image/jpeg", "image/png", "image/webp"];
export const EXT_BY_MIME: Record<ImageMime, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Detects the real format from the file's first bytes (magic numbers). */
export function detectImageType(b: Uint8Array): ImageMime | null {
  const at = (i: number) => b[i] ?? -1;
  if (at(0) === 0xff && at(1) === 0xd8 && at(2) === 0xff) return "image/jpeg";
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => at(i) === v)) return "image/png";
  const ascii = (s: number, e: number) => String.fromCharCode(...Array.from(b.slice(s, e)));
  if (b.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

/** Returns a Russian error message, or null when the file is acceptable. */
export function checkImage(declared: string, size: number, head: Uint8Array): string | null {
  if (!ALLOWED_MIME.includes(declared as ImageMime)) return "Неподдерживаемый формат. Используйте JPG, PNG или WEBP.";
  if (size <= 0) return "Файл пуст.";
  if (size > MAX_FILE_BYTES) return "Размер файла превышает 25 МБ.";
  const real = detectImageType(head);
  if (!real) return "Содержимое файла не соответствует формату JPG, PNG или WEBP.";
  if (real !== declared) return "Расширение файла не совпадает с его фактическим форматом.";
  return null;
}

/** Ensures the object received by Storage is exactly the file selected in the browser. */
export function checkStoredImage(declared: string, declaredSize: number, storedSize: number, head: Uint8Array): string | null {
  if (declaredSize !== storedSize) return "Размер сохранённого файла не совпадает с исходным. Загрузите фотографию ещё раз.";
  return checkImage(declared, storedSize, head);
}
