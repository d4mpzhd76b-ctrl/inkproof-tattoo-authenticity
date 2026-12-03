import { prepareUpload, registerAnalysis } from "./analyses.functions";
import { checkImage, type ImageMime } from "./file-validation";

/** PUT to a signed upload URL with progress reporting (0..1). */
function putWithProgress(url: string, file: File, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("content-type", file.type);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Ошибка загрузки (${xhr.status}). Попробуйте ещё раз.`)));
    xhr.onerror = () => reject(new Error("Сбой сети при загрузке. Проверьте подключение и попробуйте ещё раз."));
    xhr.send(file);
  });
}

export async function uploadAnalysis(opts: {
  token: string; file: File; width: number | null; height: number | null; mode: "quick" | "deep";
  onProgress: (p: number) => void;
   prepare: (...args: Parameters<typeof prepareUpload>) => ReturnType<typeof prepareUpload>;
   register: (...args: Parameters<typeof registerAnalysis>) => ReturnType<typeof registerAnalysis>;
}) {
  const { file } = opts;
  const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  const problem = checkImage(file.type, file.size, head);
  if (problem) throw new Error(problem);
  const fileType = file.type as ImageMime;
  const { path, uploadUrl } = await opts.prepare({ data: { token: opts.token, fileType, fileSize: file.size } });
  await putWithProgress(uploadUrl, file, opts.onProgress);
  return opts.register({ data: { token: opts.token, path, fileName: file.name, fileType, fileSize: file.size, width: opts.width, height: opts.height, lastModified: file.lastModified || null, mode: opts.mode } });
}
