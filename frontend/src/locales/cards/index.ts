import en from "./en.json";
import fr from "./fr.json";

/** The keys of the cards, from English: every other language must have them all. */
export type Key = keyof typeof en;

/** Every language of the cards, English first. Adding one: a JSON file here and a line below. */
export const CARDS: Record<string, Record<Key, string>> = { en, fr };
