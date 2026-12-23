import { describe, expect, it } from "vitest";
import { plural } from "./plural";

describe("plural", () => {
  const en = "{count, plural, one {# record} other {# records}}";

  it("picks the form of the language for the number", () => {
    expect(plural(en, 1, "en")).toBe("1 record");
    expect(plural(en, 0, "en")).toBe("0 records");
    expect(plural(en, 27, "en")).toBe("27 records");
  });

  it("knows the three forms of Polish", () => {
    const pl = "{count, plural, one {# płyta} few {# płyty} many {# płyt} other {# płyty}}";
    const said = [1, 2, 4, 5, 12, 22, 25, 105].map((n) => plural(pl, n, "pl"));
    expect(said).toEqual(["1 płyta", "2 płyty", "4 płyty", "5 płyt", "12 płyt", "22 płyty", "25 płyt", "105 płyt"]);
  });

  it("knows Russian, where 21 is like 1 and 11 is not", () => {
    const ru = "{count, plural, one {# пластинка} few {# пластинки} many {# пластинок} other {# пластинки}}";
    expect([1, 2, 5, 11, 21, 22, 100].map((n) => plural(ru, n, "ru"))).toEqual([
      "1 пластинка", "2 пластинки", "5 пластинок", "11 пластинок", "21 пластинка", "22 пластинки", "100 пластинок",
    ]);
  });

  it("knows Czech, where 5 and more are 'other'", () => {
    const cs = "{count, plural, one {# deska} few {# desky} many {# desky} other {# desek}}";
    expect([1, 3, 5, 0].map((n) => plural(cs, n, "cs"))).toEqual(["1 deska", "3 desky", "5 desek", "0 desek"]);
  });

  it("keeps what is written next to the plural, and several plurals in one text", () => {
    const text = "({count, plural, one {# disque} other {# disques}}) et {count, plural, one {# fois} other {# fois}}";
    expect(plural(text, 2, "fr")).toBe("(2 disques) et 2 fois");
  });

  it("writes the number the way the language does", () => {
    expect(plural("{count, plural, other {#}}", 1234, "en")).toBe("1,234");
    expect(plural("{count, plural, other {#}}", 1234, "de")).toBe("1.234");
  });

  it("serves languages with one form only, with no space where they have none", () => {
    expect(plural("{count, plural, other {#枚}}", 27, "ja")).toBe("27枚");
    expect(plural("{count, plural, other {#张唱片}}", 1, "zh-Hans")).toBe("1张唱片");
  });

  it("falls back to 'other' for a form the text does not have", () => {
    expect(plural("{count, plural, one {# a} other {# b}}", 3, "pl")).toBe("3 b");
  });

  it("leaves a text with no plural untouched, and never throws on an unknown language", () => {
    expect(plural("Records", 5, "en")).toBe("Records");
    expect(plural(en, 2, "tlh")).toBe("2 records");
  });

  it("lets an exact number win, as ICU does", () => {
    expect(plural("{count, plural, =0 {no record} one {# record} other {# records}}", 0, "en")).toBe("no record");
  });
});
