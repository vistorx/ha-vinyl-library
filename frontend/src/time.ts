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
