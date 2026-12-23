import { describe, expect, it } from "vitest";
import { CARDS } from "./cards";
import { PANEL } from "./panel";
import { resolveLanguage } from "./resolve";
import { translator } from "../i18n";
import { translator as cardsTranslator } from "../cards/i18n";

// The languages the backend has, read from its files: the three layers must stay in step.
const backend = Object.keys(
  import.meta.glob("../../../custom_components/vinyl_library/names/*.json"),
)
  .map((path) => path.replace(/^.*\/([^/]+)\.json$/, "$1"))
  .sort();

describe("which language answers a Home Assistant language", () => {
  const available = ["en", "fr", "pt", "zh-Hans", "nb"];
  it.each([
    ["en", "en"],
    ["fr", "fr"],
    ["fr-FR", "fr"],
    ["FR", "fr"],
    ["fr_CA", "fr"],
    ["en-GB", "en"],
    [undefined, "en"],
    ["", "en"],
    ["tlh", "en"], // nobody translated it: English, never a missing word
    ["pt-BR", "pt"],
    ["zh-CN", "zh-Hans"],
    ["zh-Hans", "zh-Hans"],
    ["zh-Hant", "en"], // Traditional Chinese is not Simplified: English beats guessing
    ["zh-TW", "en"],
    ["no", "nb"],
    ["nn", "nb"],
  ])("%s -> %s", (asked, found) => {
    expect(resolveLanguage(asked, available)).toBe(found);
  });

  it("only returns a language it was offered, and English when it was offered nothing", () => {
    expect(resolveLanguage("de", ["en", "fr"])).toBe("en");
    expect(resolveLanguage("pt-BR", ["en"])).toBe("en");
    expect(resolveLanguage("zh-CN", ["en", "fr"])).toBe("en");
  });
});

describe("the languages", () => {
  it("are the same in the panel, the cards and the backend, English first", () => {
    const panel = Object.keys(PANEL);
    expect(panel[0]).toBe("en");
    expect([...panel].sort()).toEqual(backend);
    expect([...Object.keys(CARDS)].sort()).toEqual(backend);
  });

  for (const [layer, tables] of [["panel", PANEL], ["cards", CARDS]] as const) {
    describe(layer, () => {
      const english = tables.en as Record<string, string>;
      for (const code of Object.keys(tables)) {
        it(`${code} has every string, none empty, none a bare key`, () => {
          const mine = tables[code] as Record<string, string>;
          expect(Object.keys(mine).sort()).toEqual(Object.keys(english).sort());
          for (const [key, text] of Object.entries(mine)) {
            expect(text.trim(), `${code} ${key}`).not.toBe("");
            if (code !== "en") expect(text, `${code} ${key}`).not.toBe(key); // a key that leaked
          }
        });

        if (code === "en") continue;
        it(`${code} translates the long sentences`, () => {
          const mine = tables[code] as Record<string, string>;
          const same = Object.keys(english).filter((k) => english[k].length > 30 && mine[k] === english[k]);
          expect(same, `${code} left in English`).toEqual([]);
        });
      }
    });
  }
});

describe("the translators", () => {
  it("follow the language, its base language, and fall back to English", () => {
    expect(translator("fr-CA")("tabPick")).toBe(PANEL.fr.tabPick);
    expect(translator("tlh")("tabPick")).toBe(PANEL.en.tabPick);
    expect(translator(undefined)("tabPick")).toBe(PANEL.en.tabPick);
    expect(cardsTranslator("fr")("markPlayed")).toBe(CARDS.fr.markPlayed);
    expect(cardsTranslator("tlh")("markPlayed")).toBe(CARDS.en.markPlayed);
  });

  it("never return a missing word, even if a table is incomplete", () => {
    const broken = { ...PANEL.fr } as Record<string, string>;
    delete broken.tabPick;
    const saved = PANEL.fr;
    (PANEL as Record<string, unknown>).fr = broken;
    try {
      expect(translator("fr")("tabPick")).toBe(PANEL.en.tabPick);
    } finally {
      (PANEL as Record<string, unknown>).fr = saved;
    }
  });
});
