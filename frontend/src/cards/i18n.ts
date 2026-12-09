import type { Kind } from "./types";

const EN = {
  playSomething: "Play something",
  playSomethingElse: "Play something else",
  rediscoverSomething: "Rediscover something",
  rediscoverSomethingElse: "Rediscover something else",
  markPlayed: "Mark as played",
  played: "Played ✓",
  neverPlayed: "Never played",
  lastPlayed: "Last played",
  genreNonMusic: "Other",
  close: "Close",
  plays: "Plays",
  label: "Label",
  owner: "Owner",
  mediaCondition: "Media condition",
  sleeveCondition: "Sleeve condition",
  notes: "Notes",
  openDetails: "Show the details",
  error: "Something went wrong.",
  collection: "Collection",
  titleOptional: "Title (optional)",
  nameRandom: "Vinyl Library: Play something",
  nameRediscovery: "Vinyl Library: Rediscover something",
  descRandom: "A record picked at random, to play now. Mark it as played, or ask for another one.",
  descRediscovery: "A record you never or rarely play, to rediscover. Shows when you last played it.",
};

const FR: Record<keyof typeof EN, string> = {
  playSomething: "Écouter quelque chose",
  playSomethingElse: "Écouter autre chose",
  rediscoverSomething: "Redécouvrir quelque chose",
  rediscoverSomethingElse: "Redécouvrir autre chose",
  markPlayed: "Indiquer comme écouté",
  played: "Écouté ✓",
  neverPlayed: "Jamais écouté",
  lastPlayed: "Dernière écoute\u00a0:",
  genreNonMusic: "Autre",
  close: "Fermer",
  plays: "Écoutes",
  label: "Label",
  owner: "Propriétaire",
  mediaCondition: "État du disque",
  sleeveCondition: "État de la pochette",
  notes: "Notes",
  openDetails: "Voir le détail",
  error: "Une erreur est survenue.",
  collection: "Collection",
  titleOptional: "Titre (facultatif)",
  nameRandom: "Vinyl Library : Écouter quelque chose",
  nameRediscovery: "Vinyl Library : Redécouvrir quelque chose",
  descRandom: "Un disque tiré au hasard, à écouter maintenant. Indiquez-le comme écouté, ou demandez-en un autre.",
  descRediscovery: "Un disque que vous n'écoutez jamais ou rarement, à redécouvrir. Montre sa dernière écoute.",
};

export type Key = keyof typeof EN;

export function translator(language: string | undefined) {
  const table = (language ?? "en").toLowerCase().startsWith("fr") ? FR : EN;
  return (key: Key): string => table[key];
}

export const labels = (kind: Kind): { first: Key; again: Key } =>
  kind === "random"
    ? { first: "playSomething", again: "playSomethingElse" }
    : { first: "rediscoverSomething", again: "rediscoverSomethingElse" };

/** "8 months ago", "yesterday", "il y a 8 mois": days for a few weeks, then months, then years. */
export function ago(when: string, language: string, now = new Date()): string {
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(now) - start(new Date(when))) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  if (days < 45) return rtf.format(-days, "day");
  const months = Math.round(days / 30.44);
  if (months < 24) return rtf.format(-months, "month");
  return rtf.format(-Math.round(days / 365.25), "year");
}
