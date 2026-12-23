import en from "../locales/cards/en.json";
import { resolveLanguage } from "../locales/resolve";
import type { Kind } from "./types";

export type Key = keyof typeof en;
export { ago } from "../time";

type Table = Record<Key, string>;

/**
 * The cards are loaded by Home Assistant on every page, so they carry English only. Any other
 * language is a small file of its own, fetched when a card needs it (`loadLanguage`); until it has
 * arrived the card speaks English. Adding a language is adding its file: nothing to register.
 */
const files = new Map(
  Object.entries(
    import.meta.glob<Table>(["../locales/cards/*.json", "!../locales/cards/en.json"], { import: "default" }),
  ).map(([path, load]) => [path.replace(/^.*\/([^/]+)\.json$/, "$1"), load]),
);
const codes = ["en", ...files.keys()];
const loaded = new Map<string, Table>([["en", en]]);
const codeOf = (language: string | undefined) => resolveLanguage(language, codes);

/** Fetch the language of Home Assistant (or of the browser). True when something new arrived. */
export async function loadLanguage(language: string | undefined): Promise<boolean> {
  const code = codeOf(language);
  if (loaded.has(code)) return false;
  try {
    loaded.set(code, await files.get(code)!());
    return true;
  } catch {
    return false; // the file could not be fetched: English, never a broken card
  }
}

/** The words of the cards in a language, English for what has not been loaded (yet). */
export function translator(language: string | undefined) {
  const table = loaded.get(codeOf(language)) ?? en;
  return (key: Key): string => table[key] ?? en[key];
}

export const labels = (kind: Kind): { first: Key; again: Key } =>
  kind === "random"
    ? { first: "playSomething", again: "playSomethingElse" }
    : { first: "rediscoverSomething", again: "rediscoverSomethingElse" };
