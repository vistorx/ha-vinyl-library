import { beforeEach, describe, expect, it } from "vitest";
import "./multiselect";
import type { VlMultiselect } from "./multiselect";

const OPTIONS = [
  { value: "Jazz", label: "Jazz", count: 25 },
  { value: "Rock", label: "Rock", count: 64 },
  { value: "Non-Music", label: "Autre", count: 2 },
];
const MANY = Array.from({ length: 12 }, (_, i) => ({ value: `S${i}`, label: i === 3 ? "Élégie" : `Style ${i}`, count: i + 1 }));

async function make(props: Partial<VlMultiselect> = {}): Promise<VlMultiselect> {
  const el = document.createElement("vl-multiselect") as VlMultiselect;
  Object.assign(el, { label: "Genres", options: OPTIONS, selected: [], searchLabel: "Search", clearLabel: "Clear", emptyLabel: "Nothing", ...props });
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}
const $ = <T extends Element>(el: VlMultiselect, sel: string) => el.shadowRoot!.querySelector(sel) as T | null;
const $$ = (el: VlMultiselect, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)];
async function open(el: VlMultiselect) {
  $<HTMLButtonElement>(el, ".ms-toggle")!.click();
  await el.updateComplete;
}
function changes(el: VlMultiselect): string[][] {
  const seen: string[][] = [];
  el.addEventListener("change", (e) => seen.push((e as CustomEvent<string[]>).detail));
  return seen;
}

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("vl-multiselect", () => {
  it("shows its label, and how many values are ticked", async () => {
    const none = await make();
    expect($(none, ".ms-toggle")!.textContent!.trim()).toBe("Genres");
    const two = await make({ selected: ["Jazz", "Rock"] });
    expect($(two, ".ms-toggle")!.textContent).toContain("Genres (2)");
  });

  it("opens and closes its list with the button, listing every value with its count", async () => {
    const el = await make();
    expect($(el, ".ms-panel")).toBeNull();

    await open(el);
    expect($$(el, ".ms-option")).toHaveLength(3);
    expect(el.shadowRoot!.textContent).toContain("Rock");
    expect(el.shadowRoot!.textContent).toContain("64");
    expect(el.shadowRoot!.textContent).toContain("Autre"); // the label, not the Discogs value
    expect($(el, ".ms-toggle")!.getAttribute("aria-expanded")).toBe("true");

    await open(el);
    expect($(el, ".ms-panel")).toBeNull();
  });

  it("tells the new selection when a value is ticked or unticked", async () => {
    const el = await make({ selected: ["Jazz"] });
    const seen = changes(el);
    await open(el);

    const rock = $<HTMLInputElement>(el, 'input[data-value="Rock"]')!;
    rock.checked = true;
    rock.dispatchEvent(new Event("change"));
    const jazz = $<HTMLInputElement>(el, 'input[data-value="Jazz"]')!;
    expect(jazz.checked).toBe(true);
    jazz.checked = false;
    jazz.dispatchEvent(new Event("change"));

    expect(seen).toEqual([["Jazz", "Rock"], []]);
  });

  it("offers a search box only when the list is long, and ignores case and accents", async () => {
    const short = await make();
    await open(short);
    expect($(short, ".ms-search")).toBeNull();

    const long = await make({ options: MANY });
    await open(long);
    const box = $<HTMLInputElement>(long, ".ms-search")!;
    box.value = "elegie";
    box.dispatchEvent(new Event("input"));
    await long.updateComplete;

    expect($$(long, ".ms-option")).toHaveLength(1);
    expect(long.shadowRoot!.textContent).toContain("Élégie");
    box.value = "zzz";
    box.dispatchEvent(new Event("input"));
    await long.updateComplete;
    expect($$(long, ".ms-option")).toHaveLength(0);
    expect(long.shadowRoot!.textContent).toContain("Nothing");
  });

  it("clears everything with one button that only exists when something is ticked", async () => {
    const empty = await make();
    await open(empty);
    expect($(empty, ".ms-clear")).toBeNull();

    const el = await make({ selected: ["Jazz", "Rock"] });
    const seen = changes(el);
    await open(el);
    $<HTMLButtonElement>(el, ".ms-clear")!.click();

    expect(seen).toEqual([[]]);
  });

  it("closes when you click elsewhere, not when you click inside", async () => {
    const el = await make();
    await open(el);

    $<HTMLElement>(el, ".ms-panel")!.click();
    await el.updateComplete;
    expect($(el, ".ms-panel")).not.toBeNull();

    document.body.click();
    await el.updateComplete;
    expect($(el, ".ms-panel")).toBeNull();
  });

  it("closes with Escape", async () => {
    const el = await make();
    await open(el);

    $<HTMLElement>(el, ".ms-panel")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await el.updateComplete;

    expect($(el, ".ms-panel")).toBeNull();
  });

  it("still lists a ticked value that is no longer offered, so it can be unticked", async () => {
    const el = await make({ selected: ["Opera"] });
    await open(el);

    expect($<HTMLInputElement>(el, 'input[data-value="Opera"]')!.checked).toBe(true);
  });

  it("stops listening to the page when it is removed", async () => {
    const el = await make();
    await open(el);
    el.remove();

    expect(() => document.body.click()).not.toThrow();
  });

  it("keeps its list inside the space it has, shifting left near the right edge", async () => {
    const holder = document.createElement("div");
    document.body.appendChild(holder);
    const el = document.createElement("vl-multiselect") as VlMultiselect;
    Object.assign(el, { label: "Owners", options: OPTIONS, selected: [] });
    holder.appendChild(el);
    await el.updateComplete;
    // jsdom has no layout: describe it. The page is 360 wide, the button starts at 250, the list is 240 wide.
    const rect = (left: number, width: number) => ({ left, right: left + width, width, top: 0, bottom: 0, height: 0, x: left, y: 0, toJSON() {} }) as DOMRect;
    el.getBoundingClientRect = () => rect(250, 100);
    Object.defineProperty(el, "offsetParent", { get: () => holder });
    holder.getBoundingClientRect = () => rect(0, 360);
    const original = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = function () {
      return this.classList?.contains("ms-panel") ? rect(250 + (parseFloat(this.style.left) || 0), 240) : original.call(this);
    };
    try {
      await open(el);
      await el.updateComplete;
      const shift = parseFloat($<HTMLElement>(el, ".ms-panel")!.style.left);
      expect(250 + shift + 240).toBeLessThanOrEqual(360);
      expect(shift).toBeLessThan(0);
    } finally {
      HTMLElement.prototype.getBoundingClientRect = original;
    }
  });

  it("has a button to empty the search box, only when something is typed", async () => {
    const el = await make({ options: MANY, eraseLabel: "Clear the field" });
    await open(el);
    expect($(el, ".ms-erase")).toBeNull();

    const box = $<HTMLInputElement>(el, ".ms-search")!;
    box.value = "elegie";
    box.dispatchEvent(new Event("input"));
    await el.updateComplete;
    expect($$(el, ".ms-option")).toHaveLength(1);
    const erase = $<HTMLButtonElement>(el, ".ms-erase")!;
    expect(erase.getAttribute("aria-label")).toBe("Clear the field");

    erase.click();
    await el.updateComplete;

    expect($<HTMLInputElement>(el, ".ms-search")!.value).toBe("");
    expect($$(el, ".ms-option")).toHaveLength(MANY.length);
    expect($(el, ".ms-erase")).toBeNull();
    expect(el.shadowRoot!.activeElement?.className).toContain("ms-search");
  });

  it("emptying the search box leaves the ticked values alone", async () => {
    const el = await make({ options: MANY, selected: ["S2"], eraseLabel: "Clear the field" });
    const seen = changes(el);
    await open(el);
    const box = $<HTMLInputElement>(el, ".ms-search")!;
    box.value = "style";
    box.dispatchEvent(new Event("input"));
    await el.updateComplete;

    $<HTMLButtonElement>(el, ".ms-erase")!.click();
    await el.updateComplete;

    expect(seen).toEqual([]);
    expect($<HTMLInputElement>(el, 'input[data-value="S2"]')!.checked).toBe(true);
  });
});
