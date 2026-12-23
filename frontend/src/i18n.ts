import { resolveLanguage } from "./locales/resolve";
import { PANEL, type Key } from "./locales/panel";

export type { Key };
export const KEYS = Object.keys(PANEL.en) as Key[];

/** The words of the panel in the language of Home Assistant, English as a fallback. */
export function translator(language: string | undefined): (key: Key) => string {
  const table = PANEL[resolveLanguage(language, Object.keys(PANEL))];
  return (key) => table[key] ?? PANEL.en[key];
}
