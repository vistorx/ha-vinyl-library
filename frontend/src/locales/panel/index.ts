import en from "./en.json";

/** The keys of the panel, from English: every other language must have them all. */
export type Key = keyof typeof en;
type Table = Record<Key, string>;

const files = import.meta.glob<Table>("./*.json", { eager: true, import: "default" });

/** Every language of the panel, English first: one JSON file each, found in this folder. */
export const PANEL: Record<string, Table> = { en };
for (const [path, table] of Object.entries(files).sort(([a], [b]) => a.localeCompare(b))) {
  const code = path.replace(/^.*\/([^/]+)\.json$/, "$1");
  if (code !== "en") PANEL[code] = table;
}
