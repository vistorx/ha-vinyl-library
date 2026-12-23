import { describe, expect, it } from "vitest";
import { loadLanguage, translator } from "./i18n";
import en from "../locales/cards/en.json";
import de from "../locales/cards/de.json";
import ja from "../locales/cards/ja.json";

describe("the languages of the cards are loaded when asked for, not shipped with every page", () => {
  it("speak English until the language of the user has arrived, then speak it", async () => {
    expect(translator("de")("markPlayed")).toBe(en.markPlayed);
    await loadLanguage("de");
    expect(translator("de")("markPlayed")).toBe(de.markPlayed);
    expect(translator("de-AT")("markPlayed")).toBe(de.markPlayed); // the regional code finds its language
  });

  it("says whether something new arrived, so the card knows to draw itself again", async () => {
    expect(await loadLanguage("ja")).toBe(true);
    expect(await loadLanguage("ja")).toBe(false); // already there
    expect(await loadLanguage("ja-JP")).toBe(false);
    expect(translator("ja")("markPlayed")).toBe(ja.markPlayed);
  });

  it("has nothing to load for English, for no language, or for a language nobody translated", async () => {
    expect(await loadLanguage("en")).toBe(false);
    expect(await loadLanguage(undefined)).toBe(false);
    expect(await loadLanguage("tlh")).toBe(false);
    expect(translator("tlh")("markPlayed")).toBe(en.markPlayed);
  });

  it("never shows a missing word: a key a table lacks falls back to English", async () => {
    await loadLanguage("de");
    const t = translator("de");
    for (const key of Object.keys(en) as (keyof typeof en)[]) expect(t(key)).toBeTruthy();
  });
});
