/** Codes Home Assistant or a browser may use for a language filed under another code. */
const ALIASES: Record<string, string> = { zh: "zh-Hans", "zh-cn": "zh-Hans", "zh-sg": "zh-Hans", no: "nb", nn: "nb" };
/** Traditional Chinese is a written language of its own: English beats guessing. */
const NOT_COVERED = new Set(["zh-hant", "zh-tw", "zh-hk", "zh-mo"]);

/**
 * The language of ours that answers a Home Assistant (or browser) language: the exact code, then its
 * base language (`pt-BR` finds `pt`), then English. The same rule as `names.py` on the backend.
 */
export function resolveLanguage(language: string | undefined, available: readonly string[]): string {
  if (!language) return "en";
  const lowered = language.trim().replace(/_/g, "-").toLowerCase();
  if (NOT_COVERED.has(lowered)) return "en";
  const byLower = new Map(available.map((code) => [code.toLowerCase(), code]));
  const base = lowered.split("-")[0];
  for (const candidate of [lowered, ALIASES[lowered], base, ALIASES[base]]) {
    const found = candidate && byLower.get(candidate.toLowerCase());
    if (found) return found;
  }
  return "en";
}
