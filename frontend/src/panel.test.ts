import { beforeEach, describe, expect, it, vi } from "vitest";
import "./index";
import type { Hass, VRecord } from "./api";
import type { VinylLibraryPanel } from "./panel";

type Handler = (message: Record<string, unknown>) => unknown;

const SCOPE = {
  key: "account:1",
  name: "anna",
  is_group: false,
  accounts: [{ entry_id: "e1", account_id: "1", username: "anna" }],
  shelving_mode: "artist",
  rediscovery_share: 10,
};

const FACETS = {
  genres: [
    { value: "Jazz", count: 25 },
    { value: "Rock", count: 64 },
    { value: "Non-Music", count: 2 },
  ],
  styles: [
    { value: "Grunge", count: 9 },
    { value: "Modal", count: 6 },
  ],
  owners: [{ value: "1", label: "anna", count: 91 }],
  decades: [
    { value: 1950, count: 8 },
    { value: 1970, count: 30 },
    { value: 1990, count: 12 },
    { value: 0, count: 3 },
  ],
};
const TWO_OWNERS = { ...FACETS, owners: [{ value: "1", label: "anna", count: 60 }, { value: "2", label: "ben", count: 31 }] };

function record(overrides: Partial<VRecord> = {}): VRecord {
  return {
    key: "1:1",
    title: "Kind of Blue",
    artist: "Miles Davis",
    year: 1959,
    labels: ["Columbia"],
    genres: ["Jazz"],
    styles: ["Modal"],
    media_condition: "Near Mint (NM or M-)",
    sleeve_condition: null,
    notes: "",
    cover_url: "https://i.discogs.com/cover.jpeg",
    thumb_url: null,
    owner: "anna",
    play_count: 2,
    last_played: "2026-12-01T10:00:00+00:00",
    shelf: { section: "M", rank: 1, of: 1 },
    ...overrides,
  };
}

function makeHass(options: { admin?: boolean; language?: string; handlers?: Record<string, Handler> } = {}) {
  const calls: Record<string, unknown>[] = [];
  const handlers: Record<string, Handler> = {
    "vinyl_library/scopes": () => [SCOPE],
    "vinyl_library/records": () => ({ total: 1, records: [record()] }),
    "vinyl_library/record": () => record(),
    "vinyl_library/plays": () => [{ id: "p1", record_key: "1:1", played_at: "2026-12-01T10:00:00+00:00" }],
    "vinyl_library/log_play": () => ({}),
    "vinyl_library/facets": () => FACETS,
    "vinyl_library/families": () => ({
      preset: "cross_genre",
      discogs_genres: [],
      families: [],
      unclassified: [],
      presets: [],
      records: 0,
    }),
    ...options.handlers,
  };
  const hass: Hass = {
    language: options.language ?? "en",
    user: { is_admin: options.admin ?? false },
    callWS: vi.fn(async (message: Record<string, unknown>) => {
      calls.push(message);
      const handler = handlers[message.type as string];
      if (!handler) throw new Error(`unexpected ${String(message.type)}`);
      return handler(message) as never;
    }),
  };
  return { hass, calls };
}

async function mount(hass: Hass): Promise<VinylLibraryPanel> {
  const element = document.createElement("vinyl-library-panel") as VinylLibraryPanel;
  document.body.appendChild(element);
  element.hass = hass;
  await settle(element);
  return element;
}

async function settle(element: VinylLibraryPanel) {
  for (let i = 0; i < 6; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await element.updateComplete;
  }
}

const $ = <T extends Element>(el: VinylLibraryPanel, selector: string) =>
  el.shadowRoot!.querySelector(selector) as T | null;
const $$ = (el: VinylLibraryPanel, selector: string) => [...el.shadowRoot!.querySelectorAll(selector)];

beforeEach(() => {
  document.body.innerHTML = "";
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  });
});

import type { VlMultiselect } from "./multiselect";

const ms = (panel: VinylLibraryPanel, name: string) =>
  panel.shadowRoot!.querySelector(`vl-multiselect[data-filter="${name}"]`) as VlMultiselect | null;

/** Tick (or untick) one value of a multi-select, the way a user does. */
async function tick(panel: VinylLibraryPanel, name: string, value: string) {
  const el = ms(panel, name)!;
  if (!el.shadowRoot!.querySelector(".ms-panel")) {
    el.shadowRoot!.querySelector<HTMLButtonElement>(".ms-toggle")!.click();
    await el.updateComplete;
  }
  const box = el.shadowRoot!.querySelector<HTMLInputElement>(`input[data-value="${value}"]`)!;
  box.checked = !box.checked;
  box.dispatchEvent(new Event("change"));
  await settle(panel);
}

/** Press (or release) the chip of one decade. */
async function chip(panel: VinylLibraryPanel, decade: number) {
  panel.shadowRoot!.querySelector<HTMLButtonElement>(`.decade-chip[data-decade="${decade}"]`)!.click();
  await settle(panel);
}

describe("browsing", () => {
  it("lists the records of the first scope", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);

    expect($$(panel, ".record-row")).toHaveLength(1);
    expect(panel.shadowRoot!.textContent).toContain("Kind of Blue");
    expect(panel.shadowRoot!.textContent).toContain("1 record");
    expect(calls.find((c) => c.type === "vinyl_library/records")?.scope).toBe("account:1");
  });

  it("searches as the user types", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);

    const search = $<HTMLInputElement>(panel, "#search")!;
    search.value = "miles";
    search.dispatchEvent(new Event("input"));
    await settle(panel);

    expect(calls.filter((c) => c.type === "vinyl_library/records").at(-1)?.query).toBe("miles");
  });

  it("opens a record with its details and plays, and logs a play on 'Mark as played'", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);

    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);
    expect(panel.shadowRoot!.textContent).toContain("Near Mint (NM or M-)");
    expect($(panel, ".detail .place")!.textContent!.replace(/\s+/g, " ").trim()).toBe("M · 1 / 1");
    expect($$(panel, ".plays li")).toHaveLength(1);

    $<HTMLButtonElement>(panel, "#was-played")!.click();
    await settle(panel);
    expect(calls.some((c) => c.type === "vinyl_library/log_play" && c.record === "1:1")).toBe(true);
  });

  it("shows an error from the backend instead of crashing", async () => {
    const { hass } = makeHass({
      handlers: {
        "vinyl_library/records": () => {
          throw new Error("Discogs unreachable");
        },
      },
    });
    const panel = await mount(hass);

    expect($(panel, ".error")?.textContent).toContain("Discogs unreachable");
  });
});

describe("who can do what", () => {
  it("shows a non-administrator read-only grades and no add or remove", async () => {
    const { hass } = makeHass({ admin: false });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);

    expect($(panel, "#edit")).toBeNull();
    expect($(panel, "#remove-record")).toBeNull();
    expect($(panel, '[data-tab="add"]')).toBeNull();
  });

  it("lets an administrator edit grades and notes", async () => {
    const { hass, calls } = makeHass({
      admin: true,
      handlers: { "vinyl_library/update_record": () => ({}) },
    });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);

    const form = $<HTMLFormElement>(panel, "#edit")!;
    (form.querySelector('[name="sleeve_condition"]') as HTMLSelectElement).value = "Generic";
    (form.querySelector('[name="notes"]') as HTMLTextAreaElement).value = "Gift";
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    await settle(panel);

    const update = calls.find((c) => c.type === "vinyl_library/update_record");
    expect(update).toMatchObject({ record: "1:1", sleeve_condition: "Generic", notes: "Gift" });
  });

  it("asks for confirmation before removing a record", async () => {
    const { hass, calls } = makeHass({ admin: true });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);

    vi.spyOn(window, "confirm").mockReturnValue(false);
    $<HTMLButtonElement>(panel, "#remove-record")!.click();
    await settle(panel);

    expect(calls.some((c) => c.type === "vinyl_library/remove_record")).toBe(false);
  });
});

describe("picking", () => {
  it("picks with the chosen filters and can mark the result as played", async () => {
    const { hass, calls } = makeHass({
      handlers: { "vinyl_library/pick": () => record({ title: "Nevermind", key: "1:3" }) },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="pick"]')!.click();
    await settle(panel);

    await tick(panel, "genres", "Rock");
    await chip(panel, 1990);
    const days = $<HTMLInputElement>(panel, "#pick-days")!;
    days.value = "30";
    days.dispatchEvent(new Event("change"));
    $<HTMLButtonElement>(panel, "#pick")!.click();
    await settle(panel);

    expect(calls.find((c) => c.type === "vinyl_library/pick")).toMatchObject({
      scope: "account:1",
      genres: ["Rock"],
      decades: [1990],
      not_played_days: 30,
      rediscovery: false,
    });
    expect(panel.shadowRoot!.textContent).toContain("Nevermind");

    $<HTMLButtonElement>(panel, "#picked-was-played")!.click();
    await settle(panel);
    expect(calls.some((c) => c.type === "vinyl_library/log_play" && c.record === "1:3")).toBe(true);
  });

  it("asks for a rediscovery pick", async () => {
    const { hass, calls } = makeHass({ handlers: { "vinyl_library/pick": () => record() } });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="pick"]')!.click();
    await settle(panel);

    $<HTMLButtonElement>(panel, "#rediscover")!.click();
    await settle(panel);

    expect(calls.find((c) => c.type === "vinyl_library/pick")?.rediscovery).toBe(true);
  });

  it("tells the user when nothing matches", async () => {
    const { hass } = makeHass({
      handlers: {
        "vinyl_library/pick": () => {
          throw new Error("No record matches.");
        },
      },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="pick"]')!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, "#pick")!.click();
    await settle(panel);

    expect($(panel, ".error")?.textContent).toContain("No record matches.");
  });
});

describe("shelving and stats", () => {
  it("shows the shelving sections and lets an administrator change the mode", async () => {
    const { hass, calls } = makeHass({
      admin: true,
      handlers: {
        "vinyl_library/shelving": () => ({
          mode: "artist",
          total: 1,
          sections: [
            { label: "M", count: 1, first_rank: 1, last_rank: 1, records: [{ key: "1:1", title: "Kind of Blue", artist: "Miles Davis", rank: 1, of: 1 }] },
          ],
        }),
        "vinyl_library/set_setting": () => ({}),
      },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    expect(panel.shadowRoot!.textContent).toContain("Kind of Blue — Miles Davis");

    $<HTMLButtonElement>(panel, '[data-mode="genre"]')!.click();
    await settle(panel);
    expect(calls.find((c) => c.type === "vinyl_library/set_setting")).toMatchObject({
      name: "shelving_mode",
      value: "genre",
    });
  });

  it("shows the figures", async () => {
    const { hass } = makeHass({
      handlers: {
        "vinyl_library/stats": () => ({
          records: 105, never_played_share: 42.5, plays_week: 1, plays_month: 2, plays_year: 3, plays_total: 4,
          top_records: [{ name: "Miles Davis - Kind of Blue", plays: 3 }], top_artists: [], top_genres: [],
        }),
      },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="stats"]')!.click();
    await settle(panel);

    expect($(panel, "#stat-records")?.textContent).toBe("105");
    expect(panel.shadowRoot!.textContent).toContain("42.5 %");
    expect(panel.shadowRoot!.textContent).toContain("Miles Davis - Kind of Blue");
  });
});

describe("language", () => {
  it("follows the language of the user", async () => {
    const { hass } = makeHass({ language: "fr" });
    const panel = await mount(hass);

    expect(panel.shadowRoot!.textContent).toContain("Tirage");
    expect(panel.shadowRoot!.textContent).toContain("1 disque");
  });
});

describe("past plays", () => {
  it("logs a play on a chosen past date", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);

    $<HTMLInputElement>(panel, "#played-at")!.value = "2026-12-01T20:30";
    $<HTMLButtonElement>(panel, "#was-played")!.click();
    await settle(panel);

    const log = calls.find((c) => c.type === "vinyl_library/log_play");
    expect(log?.record).toBe("1:1");
    expect(String(log?.timestamp)).toMatch(/^2026-12-0[12]T/);
  });

  it("lets an administrator clear the notes", async () => {
    const { hass, calls } = makeHass({
      admin: true,
      handlers: {
        "vinyl_library/record": () => record({ notes: "old" }),
        "vinyl_library/update_record": () => ({}),
      },
    });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);

    const form = $<HTMLFormElement>(panel, "#edit")!;
    (form.querySelector('[name="notes"]') as HTMLTextAreaElement).value = "";
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    await settle(panel);

    expect(calls.find((c) => c.type === "vinyl_library/update_record")).toMatchObject({ record: "1:1", notes: "" });
  });
});

describe("genre names", () => {
  it("never shows the Discogs 'Non-Music' genre", async () => {
    const { hass } = makeHass({
      language: "fr",
      handlers: { "vinyl_library/record": () => record({ genres: ["Non-Music"], styles: ["Audiobook"] }) },
    });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);

    expect(panel.shadowRoot!.textContent).toContain("Autre · Audiobook");
    expect(panel.shadowRoot!.textContent).not.toContain("Non-Music");
  });
});

describe("shelving all accounts together", () => {
  const TWO = [
    SCOPE,
    { ...SCOPE, key: "account:2", name: "ben", accounts: [{ entry_id: "e2", account_id: "2", username: "ben" }] },
  ];
  const sections = (account: string) => ({
    mode: "artist",
    total: 1,
    sections: [
      { label: "M", group: "M", count: 1, first_rank: 1, last_rank: 1,
        records: [{ key: `${account}:1`, account_id: account, title: "Kind of Blue", artist: "Miles Davis", rank: 1, of: 1 }] },
    ],
  });

  it("offers the choice only when there are several accounts", async () => {
    const one = await mount(makeHass({ handlers: { "vinyl_library/shelving": () => sections("1") } }).hass);
    $<HTMLButtonElement>(one, '[data-tab="shelving"]')!.click();
    await settle(one);
    expect($(one, "#all-accounts")).toBeNull();

    document.body.innerHTML = "";
    const two = await mount(
      makeHass({ handlers: { "vinyl_library/scopes": () => TWO, "vinyl_library/shelving": () => sections("2") } }).hass,
    );
    $<HTMLButtonElement>(two, '[data-tab="shelving"]')!.click();
    await settle(two);
    expect($(two, "#all-accounts")).not.toBeNull();
  });

  it("asks for every account at once and names the owner of each record", async () => {
    const { hass, calls } = makeHass({
      handlers: { "vinyl_library/scopes": () => TWO, "vinyl_library/shelving": () => sections("2") },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);

    const box = $<HTMLInputElement>(panel, "#all-accounts")!;
    box.checked = true;
    box.dispatchEvent(new Event("change"));
    await settle(panel);

    expect(calls.filter((c) => c.type === "vinyl_library/shelving").at(-1)).toMatchObject({ scope: "all" });
    expect(panel.shadowRoot!.textContent).toContain("(ben)");
  });

  it("changes the mode of the view without saving it when all accounts are shown", async () => {
    const { hass, calls } = makeHass({
      admin: false,
      handlers: { "vinyl_library/scopes": () => TWO, "vinyl_library/shelving": () => sections("1") },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    const box = $<HTMLInputElement>(panel, "#all-accounts")!;
    box.checked = true;
    box.dispatchEvent(new Event("change"));
    await settle(panel);

    const mode = $<HTMLButtonElement>(panel, '[data-mode="year"]')!;
    expect(mode.disabled).toBe(false);
    mode.click();
    await settle(panel);

    expect(calls.some((c) => c.type === "vinyl_library/set_setting")).toBe(false);
    expect(calls.filter((c) => c.type === "vinyl_library/shelving").at(-1)).toMatchObject({ scope: "all", mode: "year" });
  });
});

describe("shelving families", () => {
  const family = (
    id: string, name: string, styles: string[], count: number, enabled = true, priority = 1, optional = false,
  ) => ({ id, name, names: {}, styles, genres: [] as string[], enabled, priority, count, optional });
  const overview = (over: Record<string, unknown> = {}) => ({
    preset: "genre_groups",
    discogs_genres: ["Blues", "Jazz", "Pop", "Reggae", "Rock"],
    toggles: {},
    families: [
      family("chanson", "French chanson", ["Chanson"], 16, false, 1, true),
      family("metal", "Metal", ["Nu Metal"], 2, true, 2, true),
      family("classic", "Classic rock", ["Blues Rock"], 27, true, 3),
    ],
    unclassified: [{ style: "Modal", count: 24 }],
    presets: [
      { id: "genre_groups", names: { en: "Groups", fr: "Groupes" } },
      { id: "discogs_genres", names: { en: "Discogs genres", fr: "Genres Discogs" } },
    ],
    records: 105,
    ...over,
  });
  const base = (extra: Record<string, Handler> = {}) => ({
    "vinyl_library/shelving": () => ({ mode: "genre", total: 0, sections: [] }),
    "vinyl_library/families": () => overview(),
    "vinyl_library/set_families": () => overview(),
    "vinyl_library/apply_preset": () => overview(),
    "vinyl_library/set_rayon": () => overview(),
    ...extra,
  });
  async function openEditor(hass: Hass) {
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, "#families-toggle")?.click();
    await settle(panel);
    return panel;
  }
  const lastSaved = (calls: Record<string, unknown>[]) =>
    calls.filter((c) => c.type === "vinyl_library/set_families").at(-1) as
      | { families: { id: string; enabled: boolean; styles: string[]; genres: string[]; name: string; priority: number }[] }
      | undefined;

  async function openShelving(hass: Hass) {
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    return panel;
  }
  async function openRayons(panel: VinylLibraryPanel) {
    $<HTMLButtonElement>(panel, "#rayons-toggle")!.click();
    await settle(panel);
  }

  it("offers neither the optional shelves nor the editor to people who cannot change them", async () => {
    const { hass } = makeHass({ admin: false, handlers: base() });
    const panel = await openShelving(hass);

    expect($(panel, "#families-toggle")).toBeNull();
    expect($(panel, "#rayons-toggle")).toBeNull();
    expect($(panel, "#rayons")).toBeNull();
  });

  it("keeps the optional shelves out of the way until asked, and says how many are on", async () => {
    const { hass } = makeHass({ admin: true, handlers: base() });
    const panel = await openShelving(hass);

    expect($(panel, "#rayons")).toBeNull();
    expect($(panel, ".rayon")).toBeNull();
    expect($(panel, "#rayons-toggle")!.textContent).toContain("1/2"); // metal is on, chanson is off

    await openRayons(panel);
    expect($(panel, "#rayons")).not.toBeNull();
    $<HTMLButtonElement>(panel, "#rayons-toggle")!.click();
    await settle(panel);
    expect($(panel, "#rayons")).toBeNull();
  });

  it("lists the optional shelves with how many records each holds, off by default", async () => {
    const { hass } = makeHass({ admin: true, handlers: base() });
    const panel = await openShelving(hass);
    await openRayons(panel);

    expect($$(panel, ".rayon")).toHaveLength(2); // the non-optional "classic" is not listed
    const chanson = $<HTMLInputElement>(panel, '[data-rayon="chanson"]')!;
    expect(chanson.checked).toBe(false);
    expect($<HTMLInputElement>(panel, '[data-rayon="metal"]')!.checked).toBe(true);
    expect(panel.shadowRoot!.textContent).toContain("16");
  });

  it("switches an optional shelf on with one click and reloads the shelving", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: base() });
    const panel = await openShelving(hass);
    await openRayons(panel);
    const before = calls.filter((c) => c.type === "vinyl_library/shelving").length;

    const box = $<HTMLInputElement>(panel, '[data-rayon="chanson"]')!;
    box.checked = true;
    box.dispatchEvent(new Event("change"));
    await settle(panel);

    expect(calls.filter((c) => c.type === "vinyl_library/set_rayon").at(-1)).toMatchObject({
      rayon: "chanson",
      enabled: true,
    });
    expect(calls.filter((c) => c.type === "vinyl_library/shelving").length).toBeGreaterThan(before);
    expect($(panel, "#rayons")).not.toBeNull(); // it stays open while you tick several
  });

  it("only offers the optional shelves in genre mode", async () => {
    const { hass } = makeHass({
      admin: true,
      handlers: base({ "vinyl_library/shelving": () => ({ mode: "artist", total: 0, sections: [] }) }),
    });
    const panel = await openShelving(hass);

    expect($(panel, "#rayons-toggle")).toBeNull();
  });

  describe("opening a record from the shelving", () => {
    const shelved = () => ({
      mode: "genre",
      total: 1,
      sections: [
        {
          label: "Jazz", group: "Jazz", count: 1, first_rank: 1, last_rank: 1, span: "M",
          records: [{ key: "1:1", account_id: "1", title: "Kind of Blue", artist: "Miles Davis", rank: 1, of: 1 }],
        },
      ],
    });

    it("opens the sheet of a record when it is clicked", async () => {
      const { hass, calls } = makeHass({ handlers: base({ "vinyl_library/shelving": shelved }) });
      const panel = await openShelving(hass);

      $<HTMLElement>(panel, ".shelf-record")!.click();
      await settle(panel);

      expect(calls.filter((c) => c.type === "vinyl_library/record").at(-1)).toMatchObject({ key: "1:1" });
      expect($(panel, "#was-played")).not.toBeNull();
      expect($(panel, "dialog.sheet-dialog")).not.toBeNull();
      expect($(panel, ".shelf")).not.toBeNull(); // the sheet opens over the list, which stays
    });

    it("opens it from the keyboard too", async () => {
      const { hass } = makeHass({ handlers: base({ "vinyl_library/shelving": shelved }) });
      const panel = await openShelving(hass);

      $<HTMLElement>(panel, ".shelf-record")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
      await settle(panel);

      expect($(panel, "#was-played")).not.toBeNull();
    });

    it("goes back to the shelving, refreshed, from the sheet", async () => {
      const { hass, calls } = makeHass({ handlers: base({ "vinyl_library/shelving": shelved }) });
      const panel = await openShelving(hass);
      $<HTMLElement>(panel, ".shelf-record")!.click();
      await settle(panel);
      const before = calls.filter((c) => c.type === "vinyl_library/shelving").length;

      $<HTMLButtonElement>(panel, "#close-sheet")!.click();
      await settle(panel);

      expect($(panel, ".shelf")).not.toBeNull();
      expect($(panel, "#was-played")).toBeNull();
      expect(calls.filter((c) => c.type === "vinyl_library/shelving").length).toBeGreaterThan(before);
    });

    it("does not carry a sheet opened in the collection over to another tab", async () => {
      const { hass } = makeHass({ handlers: base({ "vinyl_library/shelving": shelved }) });
      const panel = await mount(hass);
      $<HTMLElement>(panel, ".record-row")!.click();
      await settle(panel);
      expect($(panel, "#was-played")).not.toBeNull();

      $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
      await settle(panel);

      expect($(panel, "#was-played")).toBeNull();
      expect($(panel, ".shelf")).not.toBeNull();
    });
  });

  it("shows where a long shelf starts and stops", async () => {
    const records = Array.from({ length: 9 }, (_, i) => ({
      key: `1:${i}`, account_id: "1", title: `T${i}`, artist: `A${i}`, rank: i + 1, of: 9,
    }));
    const { hass } = makeHass({
      handlers: base({
        "vinyl_library/shelving": () => ({
          mode: "genre",
          total: 9,
          sections: [{ label: "Rock", group: "Rock", count: 9, first_rank: 1, last_rank: 9, span: "A–M", records }],
        }),
      }),
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);

    expect(panel.shadowRoot!.textContent).toContain("A–M");
  });

  it("lists each family with how many records it holds and the styles nobody claims", async () => {
    const { hass } = makeHass({ admin: true, handlers: base() });
    const panel = await openEditor(hass);

    expect($$(panel, ".family")).toHaveLength(3);
    const text = panel.shadowRoot!.textContent!;
    expect(text).toContain("16");
    expect(text).toContain("Modal");
  });

  it("switches a family off and saves the whole list", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: base() });
    const panel = await openEditor(hass);

    const box = $<HTMLInputElement>(panel, '[data-family="chanson"] .f-enabled')!;
    box.checked = false;
    box.dispatchEvent(new Event("change"));
    await settle(panel);
    $<HTMLButtonElement>(panel, "#families-save")!.click();
    await settle(panel);

    const saved = lastSaved(calls)!;
    expect(saved.families.find((f) => f.id === "chanson")!.enabled).toBe(false);
    expect(saved.families.find((f) => f.id === "classic")!.enabled).toBe(true);
    expect(calls.filter((c) => c.type === "vinyl_library/shelving").length).toBeGreaterThan(1);
  });

  it("edits the styles of a family as a comma-separated list", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: base() });
    const panel = await openEditor(hass);

    const area = $<HTMLTextAreaElement>(panel, '[data-family="chanson"] .f-styles')!;
    area.value = "Chanson, Chanson Réaliste ,";
    area.dispatchEvent(new Event("change"));
    await settle(panel);
    $<HTMLButtonElement>(panel, "#families-save")!.click();
    await settle(panel);

    expect(lastSaved(calls)!.families.find((f) => f.id === "chanson")!.styles).toEqual([
      "Chanson",
      "Chanson Réaliste",
    ]);
  });

  it("files an unclassified style into a family with one choice", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: base() });
    const panel = await openEditor(hass);

    const pick = $<HTMLSelectElement>(panel, '[data-style="Modal"] select')!;
    pick.value = "classic";
    pick.dispatchEvent(new Event("change"));
    await settle(panel);
    expect($(panel, '[data-style="Modal"]')).toBeNull(); // no longer unclassified
    $<HTMLButtonElement>(panel, "#families-save")!.click();
    await settle(panel);

    expect(lastSaved(calls)!.families.find((f) => f.id === "classic")!.styles).toContain("Modal");
  });

  it("composes a group from Discogs genres with check boxes", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: base() });
    const panel = await openEditor(hass);

    const jazz = $<HTMLInputElement>(panel, '[data-family="classic"] input[data-genre="Jazz"]')!;
    expect(jazz.checked).toBe(false);
    jazz.checked = true;
    jazz.dispatchEvent(new Event("change"));
    await settle(panel);
    const rock = $<HTMLInputElement>(panel, '[data-family="classic"] input[data-genre="Rock"]')!;
    rock.checked = true;
    rock.dispatchEvent(new Event("change"));
    await settle(panel);
    rock.checked = false;
    rock.dispatchEvent(new Event("change"));
    await settle(panel);
    $<HTMLButtonElement>(panel, "#families-save")!.click();
    await settle(panel);

    expect(lastSaved(calls)!.families.find((f) => f.id === "classic")!.genres).toEqual(["Jazz"]);
  });

  it("no longer offers the old 'only cut a big genre' option", async () => {
    const { hass } = makeHass({ admin: true, handlers: base() });
    const panel = await openEditor(hass);

    expect($(panel, "#heavy-only")).toBeNull();
  });

  it("adds, renames, reorders and deletes families", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: base() });
    const panel = await openEditor(hass);

    $<HTMLButtonElement>(panel, "#family-add")!.click();
    await settle(panel);
    expect($$(panel, ".family")).toHaveLength(4);
    const added = $$(panel, ".family")[3] as HTMLElement;
    const name = added.querySelector<HTMLInputElement>(".f-name")!;
    name.value = "Dub";
    name.dispatchEvent(new Event("change"));
    await settle(panel);

    $<HTMLButtonElement>(panel, '[data-family="classic"] .f-delete')!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, "#families-save")!.click();
    await settle(panel);

    const names = lastSaved(calls)!.families.map((f) => f.name);
    expect(names).toEqual(["French chanson", "Metal", "Dub"]);
  });

  it("moves a family up the shelf", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: base() });
    const panel = await openEditor(hass);

    $<HTMLButtonElement>(panel, '[data-family="classic"] .f-up')!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, "#families-save")!.click();
    await settle(panel);

    expect(lastSaved(calls)!.families.map((f) => f.id)).toEqual(["chanson", "classic", "metal"]);
  });

  it("goes back to the default shelves after confirmation", async () => {
    vi.stubGlobal("confirm", () => true);
    const { hass, calls } = makeHass({ admin: true, handlers: base() });
    const panel = await openEditor(hass);

    $<HTMLButtonElement>(panel, "#preset-reset")!.click();
    await settle(panel);

    expect(calls.filter((c) => c.type === "vinyl_library/apply_preset").at(-1)).toMatchObject({
      preset: "genre_groups",
    });
    vi.unstubAllGlobals();
  });

  it("forces a record into a family, or back to automatic, from its sheet", async () => {
    const { hass, calls } = makeHass({
      admin: true,
      handlers: {
        ...base(),
        "vinyl_library/set_family_override": () => ({}),
        "vinyl_library/record": () => record({ family_override: "classic" }),
      },
    });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);

    const select = $<HTMLSelectElement>(panel, "#family-override")!;
    expect(select.value).toBe("classic");
    select.value = "";
    select.dispatchEvent(new Event("change"));
    await settle(panel);

    expect(calls.filter((c) => c.type === "vinyl_library/set_family_override").at(-1)).toMatchObject({
      record: "1:1",
      family: null,
    });
  });
});


describe("navigation: the back button closes the sheet instead of leaving the panel", () => {
  const sheet = (n: number) => ({
    mode: "genre",
    total: 2,
    sections: [
      {
        label: "Jazz", group: "Jazz", count: 2, first_rank: 1, last_rank: 2, span: null,
        records: [1, 2].map((i) => ({ key: `1:${i}`, account_id: "1", title: `Rec ${i}`, artist: "A", rank: i, of: n })),
      },
    ],
  });
  const handlers = () => ({
    "vinyl_library/shelving": () => sheet(2),
    "vinyl_library/records": () => ({ total: 2, records: [record({ key: "1:1" }), record({ key: "1:2", title: "Other" })] }),
    "vinyl_library/record": (m: Record<string, unknown>) => record({ key: m.key as string }),
    "vinyl_library/remove_record": () => ({}),
    "vinyl_library/log_play": () => ({}),
  });
  const open = (panel: VinylLibraryPanel, where: "collection" | "shelving", index = 0) => {
    if (where === "shelving") $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    return settle(panel).then(async () => {
      const row = $$(panel, where === "shelving" ? ".shelf-record" : ".record-row")[index] as HTMLElement;
      row.click();
      await settle(panel);
    });
  };
  const sheetOpen = (panel: VinylLibraryPanel) => $(panel, "#was-played") !== null;
  const goBack = async (panel: VinylLibraryPanel) => {
    history.back();
    await new Promise((r) => setTimeout(r, 30));
    await settle(panel);
  };

  beforeEach(() => {
    history.replaceState(null, "");
  });

  it.each(["collection", "shelving"] as const)("opening a sheet from the %s adds one history entry", async (where) => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    const before = history.length;

    await open(panel, where);

    expect(sheetOpen(panel)).toBe(true);
    expect(history.length).toBe(before + 1);
  });

  it.each(["collection", "shelving"] as const)("the browser back button closes the sheet from the %s and stays in the panel", async (where) => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    await open(panel, where);
    const here = location.href;

    await goBack(panel);

    expect(sheetOpen(panel)).toBe(false);
    expect($$(panel, where === "shelving" ? ".shelf-record" : ".record-row").length).toBeGreaterThan(0);
    expect(location.href).toBe(here);
    expect(history.state).toBeNull();
  });

  it.each(["collection", "shelving"] as const)("the Close button does the same as back, from the %s", async (where) => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    await open(panel, where);

    $<HTMLButtonElement>(panel, "#close-sheet")!.click();
    await new Promise((r) => setTimeout(r, 30));
    await settle(panel);

    expect(sheetOpen(panel)).toBe(false);
    expect(history.state).toBeNull();
  });

  it("opening and closing sheets over and over never piles up entries", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    await open(panel, "shelving", 0);
    $<HTMLButtonElement>(panel, "#close-sheet")!.click();
    await new Promise((r) => setTimeout(r, 30));
    await settle(panel);
    const afterOne = history.state;

    for (const i of [1, 0, 1]) {
      ($$(panel, ".shelf-record")[i] as HTMLElement).click();
      await settle(panel);
      expect(sheetOpen(panel)).toBe(true);
      await goBack(panel);
      expect(sheetOpen(panel)).toBe(false);
    }

    expect(afterOne).toBeNull();
    expect(history.state).toBeNull();
  });

  it("forward reopens the sheet that back closed", async () => {
    const { hass, calls } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    await open(panel, "shelving", 1);
    await goBack(panel);

    history.forward();
    await new Promise((r) => setTimeout(r, 30));
    await settle(panel);

    expect(sheetOpen(panel)).toBe(true);
    expect(calls.filter((c) => c.type === "vinyl_library/record").at(-1)).toMatchObject({ key: "1:2" });
  });

  it("changing a record inside the sheet does not add entries", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    await open(panel, "collection");
    const before = history.length;

    $<HTMLButtonElement>(panel, "#was-played")!.click();
    await settle(panel);

    expect(sheetOpen(panel)).toBe(true);
    expect(history.length).toBe(before);
  });

  it("changing tab with a sheet open drops the sheet and its entry", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    await open(panel, "collection");

    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await new Promise((r) => setTimeout(r, 30));
    await settle(panel);

    expect(sheetOpen(panel)).toBe(false);
    expect($$(panel, ".shelf-record").length).toBeGreaterThan(0);
    expect(history.state).toBeNull();
  });

  it("Escape closes the sheet", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    await open(panel, "collection");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await new Promise((r) => setTimeout(r, 30));
    await settle(panel);

    expect(sheetOpen(panel)).toBe(false);
  });

  it("removing the record closes the sheet and its entry", async () => {
    vi.stubGlobal("confirm", () => true);
    const { hass } = makeHass({ admin: true, handlers: handlers() });
    const panel = await mount(hass);
    await open(panel, "collection");

    $<HTMLButtonElement>(panel, "#remove-record")!.click();
    await new Promise((r) => setTimeout(r, 30));
    await settle(panel);

    expect(sheetOpen(panel)).toBe(false);
    expect(history.state).toBeNull();
    vi.unstubAllGlobals();
  });

  it("a sheet that cannot be loaded neither opens nor adds an entry", async () => {
    const { hass } = makeHass({
      handlers: { ...handlers(), "vinyl_library/record": () => { throw new Error("Unknown record"); } },
    });
    const panel = await mount(hass);
    const before = history.length;

    await open(panel, "collection");

    expect(sheetOpen(panel)).toBe(false);
    expect(history.length).toBe(before);
    expect(panel.shadowRoot!.textContent).toContain("Unknown record");
  });

  it("forgets a stale sheet marker left in the history by a page reload", async () => {
    history.replaceState({ vinylSheet: "1:1" }, "");
    const { hass } = makeHass({ handlers: handlers() });

    await mount(hass);

    expect(history.state).toBeNull();
  });

  it("stops listening when the panel is removed", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    await open(panel, "collection");
    panel.remove();

    await expect(goBack(panel)).resolves.toBeUndefined();
  });
});

describe("navigation: the list stays where you were", () => {
  const handlers = () => ({
    "vinyl_library/shelving": () => ({
      mode: "genre", total: 1,
      sections: [{ label: "Jazz", group: "Jazz", count: 1, first_rank: 1, last_rank: 1, span: null,
        records: [{ key: "1:1", account_id: "1", title: "Rec", artist: "A", rank: 1, of: 1 }] }],
    }),
  });
  /** jsdom has no layout: make the host's parent look like a tall scrolling container. */
  function scroller(panel: VinylLibraryPanel) {
    const box = document.createElement("div");
    box.style.overflowY = "auto";
    Object.defineProperty(box, "scrollHeight", { value: 3000, configurable: true });
    Object.defineProperty(box, "clientHeight", { value: 500, configurable: true });
    panel.parentNode!.insertBefore(box, panel);
    box.appendChild(panel);
    return box;
  }

  beforeEach(() => history.replaceState(null, ""));

  it.each(["collection", "shelving"] as const)("returns to the same place in the %s after closing a sheet", async (where) => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    const box = scroller(panel);
    if (where === "shelving") {
      $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
      await settle(panel);
    }
    box.scrollTop = 1500;

    ($(panel, where === "shelving" ? ".shelf-record" : ".record-row") as HTMLElement).click();
    await settle(panel);
    expect(box.scrollTop).toBe(1500); // the list does not move under the pop-in
    history.back();
    await new Promise((r) => setTimeout(r, 30));
    await settle(panel);

    expect(box.scrollTop).toBe(1500);
  });

  it("shows the list at once when coming back, then refreshes it quietly", async () => {
    const { hass, calls } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    ($(panel, ".shelf-record") as HTMLElement).click();
    await settle(panel);
    const before = calls.filter((c) => c.type === "vinyl_library/shelving").length;

    history.back();
    await new Promise((r) => setTimeout(r, 30));
    await settle(panel);

    expect($(panel, ".shelf-record")).not.toBeNull();
    expect(calls.filter((c) => c.type === "vinyl_library/shelving").length).toBeGreaterThan(before);
  });
});


describe("rendering: a form field must not hide a method of its form", () => {
  // In a browser, `form.remove` is the field named or identified "remove", not Element.remove():
  // Lit then fails when it takes the form out, and the whole panel stops updating.
  it("has no id or name in a form that shadows a method or property of the form", async () => {
    const { hass } = makeHass({ admin: true });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);
    const forms = $$(panel, "form");
    expect(forms.length).toBeGreaterThan(0);

    for (const form of forms) {
      for (const field of form.querySelectorAll("[id], [name]")) {
        for (const key of [field.getAttribute("id"), field.getAttribute("name")]) {
          if (key) expect(key in HTMLFormElement.prototype, `"${key}" shadows a form member`).toBe(false);
        }
      }
    }
  });
});


describe("navigation: the rest of the panel keeps its place", () => {
  const TWO = [
    SCOPE,
    { ...SCOPE, key: "account:2", name: "ben", accounts: [{ entry_id: "e2", account_id: "2", username: "ben" }] },
  ];
  const many = (n: number) => Array.from({ length: n }, (_, i) => record({ key: `1:${i}`, title: `Title ${i}` }));
  const pageOf = (all: VRecord[]) => (m: Record<string, unknown>) => ({
    total: all.length,
    records: all.slice((m.offset as number) ?? 0, ((m.offset as number) ?? 0) + ((m.limit as number) ?? 50)),
  });
  const wait = () => new Promise((r) => setTimeout(r, 30));

  beforeEach(() => history.replaceState(null, ""));

  it("comes back to the same page of the collection after a sheet", async () => {
    const all = many(120);
    const { hass, calls } = makeHass({
      handlers: { "vinyl_library/records": pageOf(all), "vinyl_library/record": (m) => all.find((r) => r.key === m.key)! },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, ".pager button:last-child")!.click();
    await settle(panel);
    expect(panel.shadowRoot!.textContent).toContain("Title 50");

    ($$(panel, ".record-row")[3] as HTMLElement).click();
    await settle(panel);
    history.back();
    await wait();
    await settle(panel);

    expect(panel.shadowRoot!.textContent).toContain("Title 50");
    expect(calls.filter((c) => c.type === "vinyl_library/records").at(-1)).toMatchObject({ offset: 50 });
  });

  it("keeps the search words when you go to another tab and back", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    const search = $<HTMLInputElement>(panel, "#search")!;
    search.value = "miles";
    search.dispatchEvent(new Event("input"));
    await settle(panel);

    $<HTMLButtonElement>(panel, '[data-tab="stats"]')!.click();
    await settle(panel).catch(() => undefined);
    $<HTMLButtonElement>(panel, '[data-tab="collection"]')!.click();
    await settle(panel);

    expect(($(panel, "#search") as HTMLInputElement).value).toBe("miles");
    expect(calls.filter((c) => c.type === "vinyl_library/records").at(-1)?.query).toBe("miles");
  });

  it("closes the sheet when you change account, and the list becomes the new account's", async () => {
    const { hass, calls } = makeHass({ handlers: { "vinyl_library/scopes": () => TWO } });
    const panel = await mount(hass);
    ($(panel, ".record-row") as HTMLElement).click();
    await settle(panel);
    expect($(panel, "#was-played")).not.toBeNull();

    const pick = $<HTMLSelectElement>(panel, "#scope")!;
    pick.value = "account:2";
    pick.dispatchEvent(new Event("change"));
    await wait();
    await settle(panel);

    expect($(panel, "#was-played")).toBeNull();
    expect(calls.filter((c) => c.type === "vinyl_library/records").at(-1)).toMatchObject({ scope: "account:2" });
    expect(history.state).toBeNull();
  });

  it("keeps 'all accounts together' and the mode after looking at a sheet", async () => {
    const shelved = (m: Record<string, unknown>) => ({
      mode: (m.mode as string) ?? "artist", total: 1,
      sections: [{ label: "J", group: "J", count: 1, first_rank: 1, last_rank: 1, span: null,
        records: [{ key: "1:1", account_id: "1", title: "Kind of Blue", artist: "Miles", rank: 1, of: 1 }] }],
    });
    const { hass, calls } = makeHass({ handlers: { "vinyl_library/scopes": () => TWO, "vinyl_library/shelving": shelved } });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    const all = $<HTMLInputElement>(panel, "#all-accounts")!;
    all.checked = true;
    all.dispatchEvent(new Event("change"));
    await settle(panel);
    $<HTMLButtonElement>(panel, '[data-mode="year"]')!.click();
    await settle(panel);

    ($(panel, ".shelf-record") as HTMLElement).click();
    await settle(panel);
    history.back();
    await wait();
    await settle(panel);

    expect(($(panel, "#all-accounts") as HTMLInputElement).checked).toBe(true);
    expect(calls.filter((c) => c.type === "vinyl_library/shelving").at(-1)).toMatchObject({ scope: "all", mode: "year" });
  });

  it("shows the record on its new shelf after it was moved from its sheet", async () => {
    let shelf = "Rock";
    const shelved = () => ({
      mode: "genre", total: 1,
      sections: [{ label: shelf, group: shelf, count: 1, first_rank: 1, last_rank: 1, span: null,
        records: [{ key: "1:1", account_id: "1", title: "Alchemy", artist: "Dire Straits", rank: 1, of: 1 }] }],
    });
    const { hass } = makeHass({
      admin: true,
      handlers: {
        "vinyl_library/shelving": shelved,
        "vinyl_library/families": () => ({
          preset: "genre_groups", toggles: {}, discogs_genres: [], unclassified: [], presets: [], records: 1,
          families: [{ id: "classic", name: "Classic", names: {}, styles: [], genres: [], enabled: true, priority: 1, optional: false, count: 0 }],
        }),
        "vinyl_library/set_family_override": () => { shelf = "Classic"; return {}; },
      },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    ($(panel, ".shelf-record") as HTMLElement).click();
    await settle(panel);

    const select = $<HTMLSelectElement>(panel, "#family-override")!;
    select.value = "classic";
    select.dispatchEvent(new Event("change"));
    await settle(panel);
    $<HTMLButtonElement>(panel, "#close-sheet")!.click();
    await wait();
    await settle(panel);

    expect($(panel, ".shelf h3")!.textContent).toContain("Classic");
  });

  it("goes on working after an error in the middle of a navigation", async () => {
    let fail = true;
    const { hass } = makeHass({
      handlers: { "vinyl_library/record": () => { if (fail) { fail = false; throw new Error("boom"); } return record(); } },
    });
    const panel = await mount(hass);

    ($(panel, ".record-row") as HTMLElement).click();
    await settle(panel);
    expect(panel.shadowRoot!.textContent).toContain("boom");
    expect($(panel, "#was-played")).toBeNull();
    ($(panel, ".record-row") as HTMLElement).click();
    await settle(panel);

    expect($(panel, "#was-played")).not.toBeNull();
    expect(panel.shadowRoot!.textContent).not.toContain("boom");
  });
});


describe("wording: the last play line puts a non-breaking space before its colon in French", () => {
  it("has one in French and none in English", async () => {
    const fr = await mount(makeHass({ language: "fr" }).hass);
    ($(fr, ".record-row") as HTMLElement).click();
    await settle(fr);
    const frText = fr.shadowRoot!.textContent!;
    expect(frText).toContain("Dernière écoute\u00a0:");
    expect(frText).not.toContain("Dernière écoute:");

    document.body.innerHTML = "";
    const en = await mount(makeHass({ language: "en" }).hass);
    ($(en, ".record-row") as HTMLElement).click();
    await settle(en);
    expect(en.shadowRoot!.textContent).toContain("Last played");
    expect(en.shadowRoot!.textContent).not.toContain("Last played:");
  });
});


describe("filters: the same everywhere, filled with what the collection really holds", () => {
  const lastRecords = (calls: Record<string, unknown>[]) =>
    calls.filter((c) => c.type === "vinyl_library/records").at(-1) as Record<string, unknown>;
  const goTab = async (panel: VinylLibraryPanel, tab: string) => {
    $<HTMLButtonElement>(panel, `[data-tab="${tab}"]`)!.click();
    await settle(panel);
  };

  it("asks which choices exist for the account and offers exactly those", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);

    expect(calls.find((c) => c.type === "vinyl_library/facets")).toMatchObject({ scope: "account:1" });
    const genres = ms(panel, "genres")!;
    genres.shadowRoot!.querySelector<HTMLButtonElement>(".ms-toggle")!.click();
    await genres.updateComplete;
    const offered = [...genres.shadowRoot!.querySelectorAll(".ms-option input")].map((i) => i.getAttribute("data-value"));
    expect(offered).toEqual(["Jazz", "Rock", "Non-Music"]);
    expect(genres.shadowRoot!.textContent).toContain("64");
    expect(genres.shadowRoot!.textContent).toContain("Other"); // never "Non-Music"
    expect(genres.shadowRoot!.textContent).not.toContain("Non-Music");
  });

  it("ticks several genres and several styles, and asks for exactly those", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);

    await tick(panel, "genres", "Rock");
    await tick(panel, "genres", "Jazz");
    await tick(panel, "styles", "Grunge");

    expect(lastRecords(calls)).toMatchObject({ genres: ["Rock", "Jazz"], styles: ["Grunge"], offset: 0 });
  });

  it("shows the number ticked on each filter and a button to clear them all", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    expect($(panel, "#clear-filters")).toBeNull();

    await tick(panel, "genres", "Rock");
    await chip(panel, 1970);
    expect(ms(panel, "genres")!.shadowRoot!.textContent).toContain("(1)");
    $<HTMLButtonElement>(panel, "#clear-filters")!.click();
    await settle(panel);

    expect($(panel, "#clear-filters")).toBeNull();
    expect(lastRecords(calls)).toMatchObject({ offset: 0 });
    expect(lastRecords(calls).genres).toBeUndefined();
    expect(lastRecords(calls).decades).toBeUndefined();
  });

  it("proposes the decades that exist, as chips, instead of an empty year box", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);

    const labels = $$(panel, ".decade-chip").map((c) => c.textContent!.replace(/\s+/g, " ").trim());
    expect(labels).toEqual(["1950s 8", "1970s 30", "1990s 12", "No year 3"]);
    expect($(panel, "#year")).toBeNull();

    await chip(panel, 1970);
    await chip(panel, 1990);
    expect(lastRecords(calls)).toMatchObject({ decades: [1970, 1990] });
    expect($(panel, '.decade-chip[data-decade="1970"]')!.getAttribute("aria-pressed")).toBe("true");
    expect($(panel, '.decade-chip[data-decade="1950"]')!.getAttribute("aria-pressed")).toBe("false");

    await chip(panel, 1970);
    expect(lastRecords(calls)).toMatchObject({ decades: [1990] });
  });

  it("keeps every decade pressed in quick succession, before the screen has redrawn", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);

    for (const d of [1970, 1990, 1950]) $<HTMLButtonElement>(panel, `.decade-chip[data-decade="${d}"]`)!.click();
    await settle(panel);

    expect(lastRecords(calls)).toMatchObject({ decades: [1970, 1990, 1950] });
  });

  it("filters by owner only when there are several owners, with the Discogs account id", async () => {
    const one = await mount(makeHass().hass);
    expect(ms(one, "owners")).toBeNull();

    document.body.innerHTML = "";
    const { hass, calls } = makeHass({ handlers: { "vinyl_library/facets": () => TWO_OWNERS } });
    const panel = await mount(hass);
    expect(ms(panel, "owners")).not.toBeNull();
    const owners = ms(panel, "owners")!;
    owners.shadowRoot!.querySelector<HTMLButtonElement>(".ms-toggle")!.click();
    await owners.updateComplete;
    expect(owners.shadowRoot!.textContent).toContain("ben");

    await tick(panel, "owners", "2");

    expect(lastRecords(calls)).toMatchObject({ owners: ["2"] });
  });

  it("goes back to the first page whenever a filter changes", async () => {
    const all = Array.from({ length: 120 }, (_, i) => record({ key: `1:${i}`, title: `T${i}` }));
    const { hass, calls } = makeHass({
      handlers: { "vinyl_library/records": (m) => ({ total: all.length, records: all.slice(m.offset as number, (m.offset as number) + 50) }) },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, ".pager button:last-child")!.click();
    await settle(panel);
    expect(lastRecords(calls)).toMatchObject({ offset: 50 });

    await tick(panel, "styles", "Modal");

    expect(lastRecords(calls)).toMatchObject({ offset: 0, styles: ["Modal"] });
  });

  it("shows the same filters in the pick tab and keeps what was ticked in the collection", async () => {
    const { hass, calls } = makeHass({ handlers: { "vinyl_library/pick": () => record() } });
    const panel = await mount(hass);
    await tick(panel, "genres", "Jazz");
    await chip(panel, 1950);

    await goTab(panel, "pick");

    for (const name of ["genres", "styles"]) expect(ms(panel, name), name).not.toBeNull();
    expect($$(panel, ".decade-chip")).toHaveLength(4);
    expect(ms(panel, "genres")!.shadowRoot!.textContent).toContain("(1)");
    $<HTMLButtonElement>(panel, "#pick")!.click();
    await settle(panel);
    expect(calls.find((c) => c.type === "vinyl_library/pick")).toMatchObject({ genres: ["Jazz"], decades: [1950] });
  });

  it("applies to the collection what was ticked in the pick tab", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    await goTab(panel, "pick");
    await tick(panel, "styles", "Grunge");

    await goTab(panel, "collection");

    expect(lastRecords(calls)).toMatchObject({ styles: ["Grunge"] });
    expect(ms(panel, "styles")!.shadowRoot!.textContent).toContain("(1)");
  });

  it("offers the owner filter in the pick tab too, and asks for the rediscovery with the filters", async () => {
    const { hass, calls } = makeHass({
      handlers: { "vinyl_library/facets": () => TWO_OWNERS, "vinyl_library/pick": () => record() },
    });
    const panel = await mount(hass);
    await goTab(panel, "pick");
    await tick(panel, "owners", "1");

    $<HTMLButtonElement>(panel, "#rediscover")!.click();
    await settle(panel);

    expect(calls.find((c) => c.type === "vinyl_library/pick")).toMatchObject({ owners: ["1"], rediscovery: true });
  });

  it("starts from nothing again, with the new choices, when the account changes", async () => {
    const other = { ...FACETS, genres: [{ value: "Reggae", count: 4 }] };
    const scopes = [
      SCOPE,
      { ...SCOPE, key: "account:2", name: "ben", accounts: [{ entry_id: "e2", account_id: "2", username: "ben" }] },
    ];
    const { hass, calls } = makeHass({
      handlers: {
        "vinyl_library/scopes": () => scopes,
        "vinyl_library/facets": (m) => (m.scope === "account:2" ? other : FACETS),
      },
    });
    const panel = await mount(hass);
    await tick(panel, "genres", "Rock");

    const pick = $<HTMLSelectElement>(panel, "#scope")!;
    pick.value = "account:2";
    pick.dispatchEvent(new Event("change"));
    await settle(panel);

    expect(calls.filter((c) => c.type === "vinyl_library/facets").at(-1)).toMatchObject({ scope: "account:2" });
    expect(lastRecords(calls)).toMatchObject({ scope: "account:2" });
    expect(lastRecords(calls).genres).toBeUndefined();
    const genres = ms(panel, "genres")!;
    if (!genres.shadowRoot!.querySelector(".ms-panel")) {
      genres.shadowRoot!.querySelector<HTMLButtonElement>(".ms-toggle")!.click();
      await genres.updateComplete;
    }
    expect([...genres.shadowRoot!.querySelectorAll(".ms-option input")].map((i) => i.getAttribute("data-value"))).toEqual(["Reggae"]);
  });

  it("keeps the search words with the filters", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    const search = $<HTMLInputElement>(panel, "#search")!;
    search.value = "miles";
    search.dispatchEvent(new Event("input"));
    await settle(panel);
    await tick(panel, "genres", "Jazz");

    expect(lastRecords(calls)).toMatchObject({ query: "miles", genres: ["Jazz"] });
  });

  it("speaks French when the user does", async () => {
    const { hass } = makeHass({ language: "fr" });
    const panel = await mount(hass);

    expect(ms(panel, "genres")!.shadowRoot!.textContent).toContain("Genres");
    expect($$(panel, ".decade-chip").map((c) => c.textContent!.replace(/\s+/g, " ").trim())).toContain("Sans année 3");
    const genres = ms(panel, "genres")!;
    genres.shadowRoot!.querySelector<HTMLButtonElement>(".ms-toggle")!.click();
    await genres.updateComplete;
    expect(genres.shadowRoot!.textContent).toContain("Autre");
  });
});

describe("adding records is no longer done here", () => {
  it("has no add tab, not even for an administrator", async () => {
    const { hass } = makeHass({ admin: true });
    const panel = await mount(hass);

    expect($(panel, '[data-tab="add"]')).toBeNull();
    expect($$(panel, "nav button")).toHaveLength(4);
  });
});

describe("where to find it, where to put it back: the category and the place", () => {
  const SHELVED = { section: "Jazz", rank: 12, of: 25 };
  const place = (el: Element | null) => el?.textContent?.replace(/\s+/g, " ").trim();

  it("shows the category and the place in it on every row of the list", async () => {
    const rows = [
      record({ key: "1:1", title: "Kind of Blue", shelf: SHELVED }),
      record({ key: "1:2", title: "Nevermind", shelf: { section: "Rock", rank: 3, of: 64 } }),
      record({ key: "1:3", title: "No shelf yet", shelf: undefined }),
    ];
    const { hass } = makeHass({ handlers: { "vinyl_library/records": () => ({ total: 3, records: rows }) } });
    localStorage.setItem("vinyl_library.view", "list");
    const panel = await mount(hass);

    const places = $$(panel, ".record-row").map((row) => place(row.querySelector(".place")));
    expect(places).toEqual(["Jazz · 12 / 25", "Rock · 3 / 64", undefined]);
  });

  it("shows them on the sheet of a record, and on the picked record", async () => {
    const { hass } = makeHass({
      handlers: {
        "vinyl_library/record": () => record({ shelf: SHELVED }),
        "vinyl_library/pick": () => record({ title: "Nevermind", shelf: { section: "Rock", rank: 3, of: 64 } }),
      },
    });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);
    expect(place($(panel, ".detail .place"))).toBe("Jazz · 12 / 25");

    $<HTMLButtonElement>(panel, "#close-sheet")!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, '[data-tab="pick"]')!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, "#pick")!.click();
    await settle(panel);
    expect(place($(panel, ".picked .place"))).toBe("Rock · 3 / 64");
  });

  it("says nothing about a place when there is none", async () => {
    const { hass } = makeHass({ handlers: { "vinyl_library/record": () => record({ shelf: undefined }) } });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);

    expect($(panel, ".detail .place")).toBeNull();
  });

  it("never shows the Discogs 'Non-Music' as a category", async () => {
    const { hass } = makeHass({
      language: "fr",
      handlers: { "vinyl_library/records": () => ({ total: 1, records: [record({ shelf: { section: "Non-Music", rank: 1, of: 2 } })] }) },
    });
    localStorage.setItem("vinyl_library.view", "list");
    const panel = await mount(hass);

    expect(place($(panel, ".record-row .place"))).toBe("Autre · 1 / 2");
  });
});

describe("clearing a field in one tap", () => {
  const lastRecords = (calls: Record<string, unknown>[]) =>
    calls.filter((c) => c.type === "vinyl_library/records").at(-1) as Record<string, unknown>;

  async function type(panel: VinylLibraryPanel, selector: string, value: string, event = "input") {
    const field = $<HTMLInputElement>(panel, selector)!;
    field.value = value;
    field.dispatchEvent(new Event(event));
    await settle(panel);
  }

  it("shows a clear button in the search field only when something is typed", async () => {
    const { hass } = makeHass();
    const panel = await mount(hass);
    expect($(panel, "#clear-search")).toBeNull();

    await type(panel, "#search", "miles");

    expect($(panel, "#clear-search")).not.toBeNull();
  });

  it("empties the search, shows the whole list again and puts the cursor back in the field", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    await type(panel, "#search", "miles");
    expect(lastRecords(calls)).toMatchObject({ query: "miles" });

    $<HTMLButtonElement>(panel, "#clear-search")!.click();
    await settle(panel);

    expect($<HTMLInputElement>(panel, "#search")!.value).toBe("");
    expect(lastRecords(calls).query).toBeUndefined();
    expect($(panel, "#clear-search")).toBeNull();
    expect(panel.shadowRoot!.activeElement?.id).toBe("search");
  });

  it("goes back to the first page when the search is cleared", async () => {
    const all = Array.from({ length: 120 }, (_, i) => record({ key: `1:${i}`, title: `T${i}` }));
    const { hass, calls } = makeHass({
      handlers: { "vinyl_library/records": (m) => ({ total: all.length, records: all.slice(m.offset as number, (m.offset as number) + 50) }) },
    });
    const panel = await mount(hass);
    await type(panel, "#search", "T");
    $<HTMLButtonElement>(panel, ".pager button:last-child")!.click();
    await settle(panel);
    expect(lastRecords(calls)).toMatchObject({ offset: 50 });

    $<HTMLButtonElement>(panel, "#clear-search")!.click();
    await settle(panel);

    expect(lastRecords(calls)).toMatchObject({ offset: 0 });
  });

  it("Escape empties the search field too", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    await type(panel, "#search", "miles");

    $<HTMLInputElement>(panel, "#search")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await settle(panel);

    expect($<HTMLInputElement>(panel, "#search")!.value).toBe("");
    expect(lastRecords(calls).query).toBeUndefined();
  });

  it("Escape in an empty search field does nothing", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    const before = calls.length;

    $<HTMLInputElement>(panel, "#search")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await settle(panel);

    expect(calls.length).toBe(before);
  });

  it("clears the 'not played for' field of the pick, so the pick has no such limit", async () => {
    const { hass, calls } = makeHass({ handlers: { "vinyl_library/pick": () => record() } });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="pick"]')!.click();
    await settle(panel);
    expect($(panel, "#clear-days")).toBeNull();
    await type(panel, "#pick-days", "30", "change");
    expect($(panel, "#clear-days")).not.toBeNull();

    $<HTMLButtonElement>(panel, "#clear-days")!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, "#pick")!.click();
    await settle(panel);

    expect($<HTMLInputElement>(panel, "#pick-days")!.value).toBe("");
    expect(calls.find((c) => c.type === "vinyl_library/pick")?.not_played_days).toBeUndefined();
  });

  it("names the buttons in the language of the user", async () => {
    const fr = await mount(makeHass({ language: "fr" }).hass);
    await type(fr, "#search", "miles");
    expect($(fr, "#clear-search")!.getAttribute("aria-label")).toBe("Vider le champ");
    document.body.innerHTML = "";
    const en = await mount(makeHass().hass);
    await type(en, "#search", "miles");
    expect($(en, "#clear-search")!.getAttribute("aria-label")).toBe("Clear the field");
  });

  it("keeps the search words when the filters are cleared, as before", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    await type(panel, "#search", "miles");
    const genres = $<HTMLElement & { shadowRoot: ShadowRoot }>(panel, 'vl-multiselect[data-filter="genres"]')!;
    genres.shadowRoot.querySelector<HTMLButtonElement>(".ms-toggle")!.click();
    await settle(panel);
    const box = genres.shadowRoot.querySelector<HTMLInputElement>('input[data-value="Jazz"]')!;
    box.checked = true;
    box.dispatchEvent(new Event("change"));
    await settle(panel);

    $<HTMLButtonElement>(panel, "#clear-filters")!.click();
    await settle(panel);

    expect(lastRecords(calls)).toMatchObject({ query: "miles" });
  });
});


describe("the trigram: shown wherever a record is placed, and corrected where it is read", () => {
  const sorted = (extra: Partial<VRecord> = {}) =>
    record({ trigram: "DAV", sort_name: "Davis, Miles", sort_key: "artist:12", sort_overridden: false, ...extra });
  const handlers = (extra: Record<string, Handler> = {}) => ({
    "vinyl_library/records": () => ({ total: 1, records: [sorted()] }),
    "vinyl_library/record": () => sorted(),
    "vinyl_library/shelving": () => ({
      mode: "artist",
      total: 1,
      sections: [
        {
          label: "D", group: "D", count: 1, first_rank: 1, last_rank: 1, span: null,
          records: [{ key: "1:1", account_id: "1", title: "Kind of Blue", artist: "Miles Davis", trigram: "DAV", rank: 1, of: 1 }],
        },
      ],
    }),
    "vinyl_library/set_sort_override": () => ({}),
    "vinyl_library/sort_artists": () => ({
      artists: [
        { key: "artist:11", artist: "The Beatles", name: "Beatles", trigram: "BEA", overridden: false, records: 12 },
        { key: "artist:12", artist: "Miles Davis", name: "Davis, Miles", trigram: "GBG", overridden: true, records: 3 },
      ],
    }),
    ...extra,
  });
  const type = async (panel: VinylLibraryPanel, selector: string, value: string) => {
    const field = $<HTMLInputElement>(panel, selector)!;
    field.value = value;
    field.dispatchEvent(new Event("input"));
    await settle(panel);
  };
  const openRecord = async (panel: VinylLibraryPanel) => {
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);
  };
  const lastCorrection = (calls: Record<string, unknown>[]) =>
    calls.filter((c) => c.type === "vinyl_library/set_sort_override").at(-1);

  it("writes the trigram after the place, in the list and on the sheet", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    localStorage.setItem("vinyl_library.view", "list");
    const panel = await mount(hass);

    expect($(panel, ".record-row .place")!.textContent).toContain("M · 1 / 1");
    expect($(panel, ".record-row .place .trigram")!.textContent).toBe("DAV");
    await openRecord(panel);
    expect($(panel, ".detail .place .trigram")!.textContent).toBe("DAV");
  });

  it("writes it on each line of a shelf", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);

    expect($(panel, ".shelf-record .trigram")!.textContent).toBe("DAV");
  });

  it("lets an administrator file an artist under another name, which recomputes the trigram", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: handlers() });
    const panel = await mount(hass);
    await openRecord(panel);

    expect($<HTMLInputElement>(panel, "#sort-name")!.value).toBe("Davis, Miles");
    await type(panel, "#sort-name", "Davis");
    $<HTMLButtonElement>(panel, "#sort-save")!.click();
    await settle(panel);

    expect(lastCorrection(calls)).toMatchObject({ key: "artist:12", name: "Davis" });
    expect(lastCorrection(calls)).not.toHaveProperty("trigram", "DAV");
  });

  it("lets an administrator force the trigram itself", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: handlers() });
    const panel = await mount(hass);
    await openRecord(panel);

    const field = $<HTMLInputElement>(panel, "#sort-trigram")!;
    expect(field.value).toBe("DAV");
    expect(field.maxLength).toBe(3);
    await type(panel, "#sort-trigram", "gbg");
    $<HTMLButtonElement>(panel, "#sort-save")!.click();
    await settle(panel);

    expect(lastCorrection(calls)).toMatchObject({ key: "artist:12", trigram: "GBG" });
  });

  it("goes back to the automatic value with one button, only shown when something was corrected", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: handlers() });
    const panel = await mount(hass);
    await openRecord(panel);
    expect($(panel, "#sort-reset")).toBeNull();

    document.body.innerHTML = "";
    const corrected = makeHass({
      admin: true,
      handlers: handlers({ "vinyl_library/record": () => sorted({ sort_overridden: true, trigram: "GBG" }) }),
    });
    const again = await mount(corrected.hass);
    await openRecord(again);
    $<HTMLButtonElement>(again, "#sort-reset")!.click();
    await settle(again);

    expect(lastCorrection(corrected.calls)).toMatchObject({ key: "artist:12", name: null, trigram: null });
    expect(calls.filter((c) => c.type === "vinyl_library/set_sort_override")).toHaveLength(0);
  });

  it("only shows the editor to administrators, and not for compilations that have no artist to correct", async () => {
    const reader = await mount(makeHass({ handlers: handlers() }).hass);
    await openRecord(reader);
    expect($(reader, "#sort-trigram")).toBeNull();

    document.body.innerHTML = "";
    const admin = await mount(
      makeHass({
        admin: true,
        handlers: handlers({ "vinyl_library/record": () => sorted({ sort_key: null, trigram: "DIV" }) }),
      }).hass,
    );
    await openRecord(admin);
    expect($(admin, "#sort-trigram")).toBeNull();
  });

  it("shows the reason when a correction is refused", async () => {
    const { hass } = makeHass({
      admin: true,
      handlers: handlers({
        "vinyl_library/set_sort_override": () => {
          throw new Error("A trigram is one to three letters or digits.");
        },
      }),
    });
    const panel = await mount(hass);
    await openRecord(panel);
    await type(panel, "#sort-trigram", "ab");
    $<HTMLButtonElement>(panel, "#sort-save")!.click();
    await settle(panel);

    expect($(panel, ".error")!.textContent).toContain("one to three letters");
  });

  it("lists every artist in shelf order in an Artists view of the shelving tab", async () => {
    const { hass } = makeHass({ admin: true, handlers: handlers() });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, "#artists-toggle")!.click();
    await settle(panel);

    const rows = $$(panel, ".artist-row");
    expect(rows.map((r) => r.querySelector(".artist-name")!.textContent)).toEqual(["The Beatles", "Miles Davis"]);
    expect(rows.map((r) => r.querySelector<HTMLInputElement>(".artist-trigram")!.value)).toEqual(["BEA", "GBG"]);
    expect(rows[0].textContent).toContain("12");
    expect(rows[1].classList.contains("corrected")).toBe(true);
  });

  it("replaces the shelves while it is open, and brings them back when closed", async () => {
    const { hass } = makeHass({ admin: true, handlers: handlers() });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    expect($$(panel, ".shelf")).toHaveLength(1);

    $<HTMLButtonElement>(panel, "#artists-toggle")!.click();
    await settle(panel);
    expect($$(panel, ".shelf")).toHaveLength(0);
    expect($(panel, "#artists-toggle")!.getAttribute("aria-pressed")).toBe("true");

    $<HTMLButtonElement>(panel, "#artists-toggle")!.click();
    await settle(panel);
    expect($$(panel, ".shelf")).toHaveLength(1);
    expect($(panel, "#artists")).toBeNull();
  });

  it("corrects a trigram from the Artists view, and resets it", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: handlers() });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, "#artists-toggle")!.click();
    await settle(panel);

    const field = $$(panel, ".artist-trigram")[0] as HTMLInputElement;
    field.value = "bti";
    field.dispatchEvent(new Event("change"));
    await settle(panel);
    expect(lastCorrection(calls)).toMatchObject({ key: "artist:11", trigram: "BTI" });

    $<HTMLButtonElement>(panel, '.artist-row[data-key="artist:12"] .artist-reset')!.click();
    await settle(panel);
    expect(lastCorrection(calls)).toMatchObject({ key: "artist:12", name: null, trigram: null });
  });

  it("lets readers read the Artists view but not change it", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    $<HTMLButtonElement>(panel, "#artists-toggle")!.click();
    await settle(panel);

    expect($$(panel, ".artist-row")).toHaveLength(2);
    expect(($$(panel, ".artist-trigram")[0] as HTMLInputElement).disabled).toBe(true);
    expect($(panel, ".artist-reset")).toBeNull();
  });

  it("speaks French", async () => {
    const { hass } = makeHass({ admin: true, language: "fr", handlers: handlers() });
    const panel = await mount(hass);
    await openRecord(panel);

    expect($(panel, ".sort-editor")!.textContent).toContain("Rangé sous");
  });
});


describe("the collection as a wall of covers", () => {
  const withCover = (extra: Partial<VRecord> = {}) =>
    record({ cover_url: "https://i.discogs.com/c.jpg", thumb_url: "https://i.discogs.com/t.jpg", trigram: "DAV", ...extra });
  const handlers = () => ({
    "vinyl_library/records": () => ({ total: 1, records: [withCover()] }),
    "vinyl_library/record": () => withCover(),
  });

  it("shows covers by default, with title, artist and the trigram on the cover", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);

    expect($(panel, "ul.records.grid")).not.toBeNull();
    expect($(panel, "ul.records.list")).toBeNull();
    const cell = $(panel, ".record-row")!;
    expect(cell.querySelector("img")!.getAttribute("src")).toBe("https://i.discogs.com/c.jpg");
    expect(cell.querySelector(".cover .tri")!.textContent).toBe("DAV");
    expect(cell.textContent).toContain("Kind of Blue");
    expect(cell.textContent).toContain("Miles Davis");
  });

  it("switches to a dense list with the place, and remembers the choice", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await mount(hass);

    $<HTMLButtonElement>(panel, "#view-list")!.click();
    await settle(panel);
    expect($(panel, "ul.records.list")).not.toBeNull();
    expect($(panel, "#view-list")!.getAttribute("aria-pressed")).toBe("true");
    expect($(panel, ".record-row .place")!.textContent).toContain("M · 1 / 1");
    expect($(panel, ".record-row .place .trigram")!.textContent).toBe("DAV");

    document.body.innerHTML = "";
    const again = await mount(makeHass({ handlers: handlers() }).hass);
    expect($(again, "ul.records.list")).not.toBeNull();
  });

  it("keeps the filters folded until asked, and counts what is ticked on the button", async () => {
    const { hass } = makeHass();
    const panel = await mount(hass);

    const toggle = $<HTMLButtonElement>(panel, "#filters-toggle")!;
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect($<HTMLElement>(panel, "#filters-panel")!.hidden).toBe(true);
    expect($(panel, ".filters-count")).toBeNull();

    toggle.click();
    await settle(panel);
    expect($<HTMLElement>(panel, "#filters-panel")!.hidden).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    await chip(panel, 1970);
    await chip(panel, 1990);
    expect($(panel, ".filters-count")!.textContent).toBe("2");
  });

  it("shows what is ticked as chips under the toolbar, each removable on its own", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    await chip(panel, 1970);
    await chip(panel, 1990);

    const chips = $$(panel, ".active-chip");
    expect(chips.map((c) => c.textContent!.replace(/\s+/g, " ").trim())).toEqual(["1970s ×", "1990s ×"]);

    (chips[0] as HTMLButtonElement).click();
    await settle(panel);
    expect(calls.filter((c) => c.type === "vinyl_library/records").at(-1)).toMatchObject({ decades: [1990] });
    expect($$(panel, ".active-chip")).toHaveLength(1);
  });
});

describe("a record opens in a pop-in over the list", () => {
  const open = async (panel: VinylLibraryPanel) => {
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);
  };

  it("keeps the list under the pop-in", async () => {
    const { hass } = makeHass();
    const panel = await mount(hass);
    await open(panel);

    const dialog = $<HTMLDialogElement>(panel, "dialog.sheet-dialog")!;
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain("Kind of Blue");
    expect($$(panel, ".record-row")).toHaveLength(1);
  });

  it("closes with the cross, like the back button does", async () => {
    const { hass } = makeHass();
    const panel = await mount(hass);
    await open(panel);
    $<HTMLButtonElement>(panel, "#close-sheet")!.click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await settle(panel);

    expect($(panel, "dialog.sheet-dialog")).toBeNull();
  });

  it("closes with a click outside the window, not inside", async () => {
    const { hass } = makeHass();
    const panel = await mount(hass);
    await open(panel);

    $<HTMLElement>(panel, "dialog.sheet-dialog .sheet")!.click();
    await settle(panel);
    expect($(panel, "dialog.sheet-dialog")).not.toBeNull();

    $<HTMLElement>(panel, "dialog.sheet-dialog")!.click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await settle(panel);
    expect($(panel, "dialog.sheet-dialog")).toBeNull();
  });

  it("keeps the editing behind a Modifier fold for administrators, and nothing for readers", async () => {
    const admin = await mount(makeHass({ admin: true }).hass);
    await open(admin);
    const fold = $<HTMLDetailsElement>(admin, "details.edit")!;
    expect(fold.open).toBe(false);
    expect(fold.querySelector("form#edit")).not.toBeNull();
    expect(fold.querySelector("summary")!.textContent).toBe("Edit");

    document.body.innerHTML = "";
    const reader = await mount(makeHass().hass);
    await open(reader);
    expect($(reader, "details.edit")).toBeNull();
    expect(reader.shadowRoot!.textContent).toContain("Near Mint (NM or M-)");
  });

  it("shows the cover at its own proportions, above the text", async () => {
    const { hass } = makeHass({
      handlers: { "vinyl_library/record": () => record({ cover_url: "https://i.discogs.com/c.jpg" }) },
    });
    const panel = await mount(hass);
    await open(panel);

    expect($<HTMLImageElement>(panel, "dialog.sheet-dialog img.cover")!.src).toBe("https://i.discogs.com/c.jpg");
  });
});


describe("the shelving tab as shelves that fold", () => {
  const section = (label: string, titles: string[], first = 1) => ({
    label,
    group: label,
    count: titles.length,
    first_rank: first,
    last_rank: first + titles.length - 1,
    span: null,
    records: titles.map((title, i) => ({
      key: `1:${first + i}`,
      account_id: "1",
      title,
      artist: "Somebody",
      trigram: label.slice(0, 1).repeat(3),
      rank: first + i,
      of: 5,
    })),
  });
  const handlers = () => ({
    "vinyl_library/shelving": () => ({
      mode: "artist",
      total: 5,
      sections: [section("B", ["Abbey Road", "Revolver"]), section("D", ["Kind of Blue"], 3), section("0–9", ["1999"], 4)],
    }),
    "vinyl_library/set_setting": () => ({}),
  });
  const openShelving = async (hass: Hass) => {
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);
    return panel;
  };

  it("chooses the mode with four buttons, the current one pressed", async () => {
    const { hass, calls } = makeHass({ admin: true, handlers: handlers() });
    const panel = await openShelving(hass);

    expect($(panel, "select#mode")).toBeNull();
    const buttons = $$(panel, ".modes [data-mode]") as HTMLButtonElement[];
    expect(buttons.map((b) => b.dataset.mode)).toEqual(["artist", "genre", "style", "year"]);
    expect(buttons.map((b) => b.getAttribute("aria-pressed"))).toEqual(["true", "false", "false", "false"]);
    expect(buttons.map((b) => b.textContent!.trim())).toEqual(["Artist", "Genre", "Style", "Year"]);

    buttons[2].click();
    await settle(panel);
    expect(calls.find((c) => c.type === "vinyl_library/set_setting")).toMatchObject({ name: "shelving_mode", value: "style" });
  });

  it("lets a reader look at the mode but not change it", async () => {
    const { hass, calls } = makeHass({ handlers: handlers() });
    const panel = await openShelving(hass);

    const buttons = $$(panel, ".modes [data-mode]") as HTMLButtonElement[];
    expect(buttons.every((b) => b.disabled)).toBe(true);
    buttons[1].click();
    await settle(panel);
    expect(calls.some((c) => c.type === "vinyl_library/set_setting")).toBe(false);
  });

  it("folds each shelf, the first one open, with its name, how many it holds and its range", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await openShelving(hass);

    const shelves = $$(panel, "details.shelf") as HTMLDetailsElement[];
    expect(shelves.map((d) => d.open)).toEqual([true, false, false]);
    expect(shelves.map((d) => d.querySelector("h3")!.textContent!.replace(/\s+/g, " ").trim())).toEqual([
      "B (2 · 1–2)",
      "D (1 · 3–3)",
      "0–9 (1 · 4–4)",
    ]);
  });

  it("writes on each line the trigram, the record and its rank on the shelf", async () => {
    const { hass } = makeHass({ handlers: handlers() });
    const panel = await openShelving(hass);

    const line = $(panel, ".shelf-record")!;
    expect(line.querySelector(".trigram")!.textContent).toBe("BBB");
    expect(line.textContent).toContain("Abbey Road — Somebody");
    expect(line.querySelector(".rank")!.textContent).toBe("1");
  });

  it("puts the shelf settings of an administrator behind one fold, and gives readers none", async () => {
    const admin = await openShelving(makeHass({ admin: true, handlers: handlers() }).hass);
    const fold = $<HTMLDetailsElement>(admin, "details.settings")!;
    expect(fold.open).toBe(false);
    expect(fold.querySelector("summary")!.textContent).toBe("Settings");
    expect(fold.querySelector("#families-toggle")).not.toBeNull();

    document.body.innerHTML = "";
    const reader = await openShelving(makeHass({ handlers: handlers() }).hass);
    expect($(reader, "details.settings")).toBeNull();
  });

  it("speaks French", async () => {
    const { hass } = makeHass({ admin: true, language: "fr", handlers: handlers() });
    const panel = await openShelving(hass);

    expect($(panel, "details.settings summary")!.textContent).toBe("Réglages");
    expect(($$(panel, ".modes [data-mode]") as HTMLElement[]).map((b) => b.textContent!.trim())).toEqual([
      "Artiste",
      "Genre",
      "Style",
      "Année",
    ]);
  });
});


describe("the pick tab looks like the dashboard cards", () => {
  const picked = (extra: Partial<VRecord> = {}) =>
    record({
      key: "1:9",
      title: "Nevermind",
      artist: "Nirvana",
      year: 1991,
      genres: ["Rock"],
      styles: ["Grunge"],
      cover_url: "https://i.discogs.com/n.jpg",
      owner: "anna",
      last_played: "2026-04-08T10:00:00+00:00",
      trigram: "NIR",
      shelf: { section: "Rock", rank: 3, of: 64 },
      ...extra,
    });
  const handlers = () => ({ "vinyl_library/pick": () => picked(), "vinyl_library/record": () => picked() });
  const flat = (el: Element | null) => el!.textContent!.replace(/\s+/g, " ").trim();
  const openPick = async (hass: Hass) => {
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="pick"]')!.click();
    await settle(panel);
    return panel;
  };
  const press = async (panel: VinylLibraryPanel, selector: string) => {
    $<HTMLButtonElement>(panel, selector)!.click();
    await settle(panel);
  };

  it("offers the two picks as the cards do, the first one standing out, before anything is picked", async () => {
    const panel = await openPick(makeHass({ handlers: handlers() }).hass);

    expect($(panel, ".picked")).toBeNull();
    expect(flat($(panel, "#pick"))).toBe("Play something");
    expect(flat($(panel, "#rediscover"))).toBe("Rediscover something");
    expect($(panel, "#pick")!.classList.contains("primary")).toBe(true);
    expect($(panel, "#picked-was-played")).toBeNull();
  });

  it("shows the picked record the way a card does: cover, title, artist, year, kinds, place", async () => {
    const panel = await openPick(makeHass({ handlers: handlers() }).hass);
    await press(panel, "#pick");

    expect($<HTMLImageElement>(panel, ".picked .cover-frame img.cover")!.src).toBe("https://i.discogs.com/n.jpg");
    expect(flat($(panel, ".picked h2"))).toBe("Nevermind");
    expect(flat($(panel, ".picked .info"))).toContain("Nirvana · 1991");
    expect(flat($(panel, ".picked .info"))).toContain("Rock · Grunge");
    expect(flat($(panel, ".picked .place"))).toBe("Rock · 3 / 64 · NIR");
    expect($(panel, ".picked .owner")).toBeNull(); // not the Discogs account
    expect(flat($(panel, ".picked .last-played"))).toContain("Last played");
  });

  it("words the buttons as the cards do, and the one that was used becomes 'something else'", async () => {
    const panel = await openPick(makeHass({ handlers: handlers() }).hass);
    await press(panel, "#pick");
    expect(flat($(panel, "#picked-was-played"))).toBe("Mark as played");
    expect(flat($(panel, "#pick"))).toBe("Play something else");
    expect(flat($(panel, "#rediscover"))).toBe("Rediscover something");

    await press(panel, "#rediscover");
    expect(flat($(panel, "#pick"))).toBe("Play something");
    expect(flat($(panel, "#rediscover"))).toBe("Rediscover something else");
  });

  it("words and colours 'Mark as played' in the record sheet as in the Pick tab and on the cards", async () => {
    for (const [language, label] of [["en", "Mark as played"], ["fr", "Indiquer comme écouté"]] as const) {
      document.body.innerHTML = "";
      const panel = await mount(makeHass({ language }).hass);
      $<HTMLElement>(panel, ".record-row")!.click();
      await settle(panel);
      const button = $(panel, "#was-played")!;
      expect(flat(button)).toBe(label);
      expect(button.classList.contains("secondary")).toBe(true); // dark, never blue
      expect(button.classList.contains("primary")).toBe(false);
    }
  });

  it("puts the picks on the left, in blue, and 'Mark as played' on the right, whatever was picked", async () => {
    const panel = await openPick(makeHass({ handlers: handlers() }).hass);
    const order = () => [...panel.shadowRoot!.querySelectorAll(".pick-actions button")].map((b) => b.id);
    const blue = (id: string) => $(panel, `#${id}`)!.classList.contains("primary");

    // before anything is picked: the two picks, both blue
    expect(order()).toEqual(["pick", "rediscover"]);
    expect(blue("pick") && blue("rediscover")).toBe(true);

    await press(panel, "#pick");
    expect(order()).toEqual(["pick", "rediscover", "picked-was-played"]);
    expect(blue("pick") && blue("rediscover")).toBe(true);
    expect(blue("picked-was-played")).toBe(false); // not blue: the picks are the main thing
    expect($(panel, "#picked-was-played")!.classList.contains("secondary")).toBe(true);

    await press(panel, "#picked-was-played");
    expect(order()).toEqual(["pick", "rediscover", "picked-was-played"]);
    // the same colours once played: only the label changes, the cover frame turns green
    expect($(panel, "#picked-was-played")!.classList.contains("secondary")).toBe(true);
    expect($(panel, "#picked-was-played")!.classList.contains("done")).toBe(false);
    expect(blue("pick") && blue("rediscover")).toBe(true);
  });

  it("tells when a rediscovery was last played, like the rediscovery card", async () => {
    const panel = await openPick(makeHass({ handlers: handlers() }).hass);
    await press(panel, "#rediscover");
    expect(flat($(panel, ".picked .last-played"))).toMatch(/^Last played .+ ago$|^Last played /);

    document.body.innerHTML = "";
    const never = await openPick(makeHass({ handlers: { "vinyl_library/pick": () => picked({ last_played: null }) } }).hass);
    await press(never, "#rediscover");
    expect(flat($(never, ".picked .last-played"))).toBe("Never played");
  });

  it("marks it played with a green frame and a 'Played' label, until another is picked", async () => {
    const { hass, calls } = makeHass({ handlers: handlers() });
    const panel = await openPick(hass);
    await press(panel, "#pick");
    expect($(panel, ".picked .cover-frame")!.classList.contains("played")).toBe(false);

    await press(panel, "#picked-was-played");
    expect(calls.some((c) => c.type === "vinyl_library/log_play" && c.record === "1:9")).toBe(true);
    expect($(panel, ".picked .cover-frame")!.classList.contains("played")).toBe(true);
    const done = $<HTMLButtonElement>(panel, "#picked-was-played")!;
    expect(flat(done)).toBe("Played ✓");
    expect(done.disabled).toBe(true);

    await press(panel, "#pick");
    expect($(panel, ".picked .cover-frame")!.classList.contains("played")).toBe(false);
    expect(flat($(panel, "#picked-was-played"))).toBe("Mark as played");
  });

  it("opens the record in the pop-in when its cover or title is clicked, or on Enter", async () => {
    const panel = await openPick(makeHass({ handlers: handlers() }).hass);
    await press(panel, "#pick");

    const frame = $<HTMLElement>(panel, ".picked .cover-frame")!;
    expect(frame.getAttribute("role")).toBe("button");
    expect(frame.tabIndex).toBe(0);
    frame.click();
    await settle(panel);
    expect($<HTMLDialogElement>(panel, "dialog.sheet-dialog")!.open).toBe(true);
    expect(flat($(panel, "dialog.sheet-dialog"))).toContain("Nevermind");

    await press(panel, "#close-sheet");
    await new Promise((resolve) => setTimeout(resolve, 20));
    await settle(panel);
    $<HTMLElement>(panel, ".picked h2")!.click();
    await settle(panel);
    expect($(panel, "dialog.sheet-dialog")).not.toBeNull();
  });

  it("keeps the filters of the pick behind a 'Refine' fold, with a count of what is ticked", async () => {
    const { hass, calls } = makeHass({ handlers: handlers() });
    const panel = await openPick(hass);

    const fold = $<HTMLDetailsElement>(panel, "details.refine")!;
    expect(fold.open).toBe(false);
    expect(fold.querySelector("summary")!.textContent).toContain("Refine the pick");
    expect(fold.querySelector("vl-multiselect")).not.toBeNull();
    expect(fold.querySelector("#pick-days")).not.toBeNull();
    expect(fold.querySelector(".filters-count")).toBeNull();

    await chip(panel, 1970);
    expect(fold.querySelector(".filters-count")!.textContent).toBe("1");
    await press(panel, "#pick");
    expect(calls.filter((c) => c.type === "vinyl_library/pick").at(-1)).toMatchObject({ decades: [1970] });
  });

  it("speaks French", async () => {
    const panel = await openPick(makeHass({ language: "fr", handlers: handlers() }).hass);
    expect(flat($(panel, "#pick"))).toBe("Écouter quelque chose");
    expect(flat($(panel, "#rediscover"))).toBe("Redécouvrir quelque chose");
    expect(flat($(panel, "details.refine summary"))).toContain("Affiner le tirage");

    await press(panel, "#rediscover");
    expect(flat($(panel, "#picked-was-played"))).toBe("Indiquer comme écouté");
    expect(flat($(panel, "#rediscover"))).toBe("Redécouvrir autre chose");
    expect($(panel, ".picked .last-played")!.textContent).toContain("Dernière écoute\u00a0:"); // a non-breaking space
  });
});

describe("formats (#20): CDs and cassettes next to the vinyl", () => {
  const MIXED_FORMATS = {
    ...FACETS,
    formats: [
      { value: "Vinyl", count: 80 },
      { value: "CD", count: 11 },
    ],
  };
  const ONE_FORMAT = { ...FACETS, formats: [{ value: "Vinyl", count: 91 }] };
  const lastRecords = (calls: Record<string, unknown>[]) =>
    [...calls].reverse().find((c) => c.type === "vinyl_library/records") as Record<string, unknown>;
  const flat = (el: Element | null) => el!.textContent!.replace(/\s+/g, " ").trim();

  it("offers a Format filter only when the collection has several formats", async () => {
    const one = await mount(makeHass({ handlers: { "vinyl_library/facets": () => ONE_FORMAT } }).hass);
    expect(ms(one, "formats")).toBeNull();

    document.body.innerHTML = "";
    const none = await mount(makeHass().hass); // an older server sends no formats at all
    expect(ms(none, "formats")).toBeNull();

    document.body.innerHTML = "";
    const { hass } = makeHass({ handlers: { "vinyl_library/facets": () => MIXED_FORMATS } });
    const panel = await mount(hass);
    expect(ms(panel, "formats")).not.toBeNull();
  });

  it("sends the ticked formats with the records, and shows them as removable chips", async () => {
    const { hass, calls } = makeHass({ handlers: { "vinyl_library/facets": () => MIXED_FORMATS } });
    const panel = await mount(hass);

    await tick(panel, "formats", "CD");

    expect(lastRecords(calls)).toMatchObject({ formats: ["CD"] });
    expect(flat($(panel, ".chosen")!)).toContain("CD");
    $<HTMLButtonElement>(panel, ".chosen button")!.click();
    await settle(panel);
    expect(lastRecords(calls)!.formats).toBeUndefined();
  });

  it("sends the ticked formats with the pick, and 'Clear filters' empties them", async () => {
    const { hass, calls } = makeHass({ handlers: { "vinyl_library/facets": () => MIXED_FORMATS } });
    const panel = await mount(hass);
    await tick(panel, "formats", "CD");

    $<HTMLButtonElement>(panel, "#clear-filters")!.click();
    await settle(panel);

    expect(lastRecords(calls)!.formats).toBeUndefined();
  });

  const shelved = (format: string | null, label: string, n: number, first: number) => ({
    label,
    group: label,
    format,
    count: n,
    first_rank: first,
    last_rank: first + n - 1,
    records: Array.from({ length: n }, (_, i) => ({
      key: `1:${first + i}`,
      account_id: "1",
      title: `${format}-${label}-${i}`,
      artist: "A",
      rank: first + i,
      of: n,
    })),
  });

  it("shows each format's shelves under its own heading, when there are several formats", async () => {
    const { hass } = makeHass({
      handlers: {
        "vinyl_library/facets": () => MIXED_FORMATS,
        "vinyl_library/shelving": () => ({
          mode: "genre",
          total: 5,
          sections: [shelved("Vinyl", "Jazz", 3, 1), shelved("CD", "Jazz", 2, 1)],
        }),
      },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);

    const heads = [...panel.shadowRoot!.querySelectorAll(".format-head")].map(flat);
    expect(heads).toEqual(["Vinyl (3)", "CD (2)"]);
    expect(panel.shadowRoot!.querySelectorAll("details.shelf")).toHaveLength(2);
  });

  it("shows no format heading for a collection of one format", async () => {
    const { hass } = makeHass({
      handlers: {
        "vinyl_library/shelving": () => ({ mode: "genre", total: 3, sections: [shelved(null, "Jazz", 3, 1)] }),
      },
    });
    const panel = await mount(hass);
    $<HTMLButtonElement>(panel, '[data-tab="shelving"]')!.click();
    await settle(panel);

    expect(panel.shadowRoot!.querySelector(".format-head")).toBeNull();
  });

  it("tells the format of the place of a record that is not on the vinyl shelves", async () => {
    const cd = record({ shelf: { section: "Rock", rank: 2, of: 5, format: "CD" }, trigram: "BEA" });
    const { hass } = makeHass({
      handlers: {
        "vinyl_library/records": () => ({ total: 1, records: [cd] }),
        "vinyl_library/record": () => cd,
      },
    });
    const panel = await mount(hass);
    $<HTMLElement>(panel, ".record-row")!.click();
    await settle(panel);

    expect(flat($(panel, "dialog.sheet-dialog .place")!)).toBe("CD · Rock · 2 / 5 · BEA");
  });

});

describe("hass updates", () => {
  it("does not redraw the panel for the many hass updates that change nothing it shows", async () => {
    const { hass, calls } = makeHass();
    const panel = await mount(hass);
    const render = vi.spyOn(panel as unknown as { render: () => unknown }, "render");
    const asked = calls.length;

    // Home Assistant hands over a new hass each time any entity changes
    for (let i = 0; i < 5; i++) {
      panel.hass = { ...hass, states: { tick: i } } as unknown as Hass;
      await settle(panel);
    }
    expect(render).not.toHaveBeenCalled();
    expect(calls.length).toBe(asked); // and nothing is fetched again either

    // but the language or the role still do change what is drawn
    panel.hass = { ...hass, language: "fr" } as unknown as Hass;
    await settle(panel);
    expect(render).toHaveBeenCalled();
    expect(panel.shadowRoot!.textContent).toContain("Collection");
  });
});


describe("the tab bar", () => {
  it("stays on one line and scrolls, so a long word in another language never breaks it (#5)", async () => {
    const { hass } = makeHass({ language: "ru" });
    const panel = await mount(hass);
    const css = [panel.constructor as unknown as { styles: { cssText: string } | { cssText: string }[] }]
      .flatMap((c) => (Array.isArray(c.styles) ? c.styles : [c.styles]))
      .map((s) => s.cssText)
      .join("\n");
    const nav = /nav\s*\{[^}]*\}/.exec(css)![0];
    expect(nav).toContain("overflow-x: auto");
    expect(nav).not.toContain("wrap");
    expect(/button\.tab\s*\{[^}]*\}/.exec(css)![0]).toContain("white-space: nowrap");
  });
});

describe("sync button", () => {
  it("pulls from Discogs, says what changed and reloads the list", async () => {
    const { hass, calls } = makeHass({
      handlers: { "vinyl_library/sync": () => ({ added: 2, removed: 1, failed: [] }) },
    });
    const panel = await mount(hass);
    const before = calls.filter((c) => c.type === "vinyl_library/records").length;

    $<HTMLButtonElement>(panel, "button.sync")!.click();
    await settle(panel);

    expect($(panel, ".message")!.textContent).toContain("Added: 2 · Removed: 1");
    expect(calls.filter((c) => c.type === "vinyl_library/records").length).toBe(before + 1);
    expect($<HTMLButtonElement>(panel, "button.sync")!.disabled).toBe(false);
  });

  it("names the accounts that failed", async () => {
    const { hass } = makeHass({
      handlers: { "vinyl_library/sync": () => ({ added: 0, removed: 0, failed: ["anna"] }) },
    });
    const panel = await mount(hass);

    $<HTMLButtonElement>(panel, "button.sync")!.click();
    await settle(panel);

    expect($(panel, ".error")!.textContent).toContain("Could not sync: anna");
  });
});
