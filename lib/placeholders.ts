/** A value counts as unfilled while it still contains the word TODO. */
export const isTodo = (v: unknown): boolean => typeof v === "string" && /\bTODO\b/.test(v);

/** Walk the exports of content/placeholders.ts and list every unfilled path. */
export function listUnfilled(value: unknown, path = ""): string[] {
  if (isTodo(value)) return [path];
  if (Array.isArray(value)) return value.flatMap((v, i) => listUnfilled(v, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => listUnfilled(v, path ? `${path}.${k}` : k));
  }
  return [];
}
