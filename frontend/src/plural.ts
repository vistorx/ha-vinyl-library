/**
 * Plural forms, written the way Home Assistant's own frontend writes them (ICU):
 * `{count, plural, one {# record} other {# records}}`. The language picks the form for the number
 * (`Intl.PluralRules`: Polish has one / few / many / other, Japanese only other); `#` is the number.
 * A text with no such block is returned as it is.
 */
const BLOCK = /\{count, plural,((?:\s*(?:=\d+|\w+)\s*\{[^{}]*\})+)\s*\}/g;
const FORM = /(=\d+|\w+)\s*\{([^{}]*)\}/g;

function rulesFor(language: string): Intl.PluralRules {
  try {
    return new Intl.PluralRules(language);
  } catch {
    return new Intl.PluralRules("en"); // a code the browser does not know: never throw on a label
  }
}

export function plural(template: string, count: number, language: string): string {
  return template.replace(BLOCK, (_block, forms: string) => {
    const table = new Map<string, string>();
    for (const form of forms.matchAll(FORM)) table.set(form[1], form[2]);
    const exact = `=${count}`;
    const chosen = table.has(exact) ? exact : rulesFor(language).select(count);
    const text = table.get(chosen) ?? table.get("other") ?? "";
    let shown: string;
    try {
      shown = count.toLocaleString(language);
    } catch {
      shown = String(count);
    }
    return text.replace(/#/g, shown);
  });
}
