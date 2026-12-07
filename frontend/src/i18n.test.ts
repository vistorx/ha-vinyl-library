import { describe, expect, it } from "vitest";
import { KEYS, translator } from "./i18n";

const en = translator("en");
const fr = translator("fr");

describe("wording of the panel", () => {
  it("has every string in both languages, none empty", () => {
    for (const key of KEYS) {
      expect(en(key), `en ${key}`).toBeTruthy();
      expect(fr(key), `fr ${key}`).toBeTruthy();
    }
  });

  it("never shows the retired word 'family' to a user", () => {
    for (const key of KEYS) {
      expect(en(key).toLowerCase(), `en ${key}`).not.toContain("famil");
      expect(fr(key).toLowerCase(), `fr ${key}`).not.toContain("famil");
    }
  });

  it("puts a space before French double punctuation", () => {
    for (const key of KEYS) expect(fr(key), `fr ${key}`).not.toMatch(/[^\s\u00a0][:;?!]/);
  });

  it("translates the long sentences", () => {
    for (const key of KEYS) {
      if (en(key).length > 25) expect(fr(key), key).not.toBe(en(key));
    }
  });

  it("calls the way back from a sheet 'Back' / 'Retour', as the browser button does", () => {
    expect(en("back")).toBe("Back");
    expect(fr("back")).toBe("Retour");
  });
});
