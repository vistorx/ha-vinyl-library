import { resolveLanguage } from "../locales/resolve";
import { CARDS, type Key } from "../locales/cards";
import type { Kind } from "./types";

export type { Key };
export { ago } from "../time";

/** The words of the cards in the language of Home Assistant (or of the browser), English as a fallback. */
export function translator(language: string | undefined) {
  const table = CARDS[resolveLanguage(language, Object.keys(CARDS))];
  return (key: Key): string => table[key] ?? CARDS.en[key];
}

export const labels = (kind: Kind): { first: Key; again: Key } =>
  kind === "random"
    ? { first: "playSomething", again: "playSomethingElse" }
    : { first: "rediscoverSomething", again: "rediscoverSomethingElse" };
