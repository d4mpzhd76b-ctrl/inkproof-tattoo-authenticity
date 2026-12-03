const KEY = "ta.owner.v1";
/** Private per-browser key that proves ownership of uploaded checks until sign-in exists. Browser only. */
export function getOwnerToken(): string {
  let t = localStorage.getItem(KEY);
  if (!t || t.length < 32) {
    t = `${crypto.randomUUID()}${crypto.randomUUID()}`.replaceAll("-", "");
    localStorage.setItem(KEY, t);
  }
  return t;
}
