import en from "./en.json";
import fr from "./fr.json";

/** The keys of the panel, from English: every other language must have them all. */
export type Key = keyof typeof en;

/** Every language of the panel, English first. Adding one: a JSON file here and a line below. */
export const PANEL: Record<string, Record<Key, string>> = { en, fr };
