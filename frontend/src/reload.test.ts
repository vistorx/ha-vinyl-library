import { describe, expect, it, vi } from "vitest";

/**
 * An open tab reloads the panel's module when Home Assistant reconnects after an update, and the
 * browser refuses to define an element twice. Every module must survive being loaded again.
 */
describe("loading a bundle a second time in the same page", () => {
  for (const module of ["./index", "./multiselect", "./cards/index"]) {
    it(`${module} does not throw`, async () => {
      await import(/* @vite-ignore */ module);
      vi.resetModules();

      await expect(import(/* @vite-ignore */ module)).resolves.toBeDefined();
    });
  }

  it("keeps the first definition of each element, and the card picker lists each card once", async () => {
    await import("./cards/index");
    const first = customElements.get("vinyl-library-random-card");
    vi.resetModules();
    await import("./cards/index");

    expect(customElements.get("vinyl-library-random-card")).toBe(first);
    const cards = (window as unknown as { customCards: { type: string }[] }).customCards;
    expect(cards.filter((c) => c.type === "vinyl-library-random-card")).toHaveLength(1);
  });
});
