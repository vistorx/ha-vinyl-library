import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "./index";
import "./cards/index";
import type { Hass, VRecord } from "./api";
import type { VinylLibraryPanel } from "./panel";
import type { DailyCard } from "./cards/daily-card";
import type { CardHass, DailyState } from "./cards/types";

/**
 * A record says the same things in the same order wherever it is shown:
 * title, artist and year, kinds, place and trigram, last play.
 */

const RECORD: VRecord = {
  key: "1:7",
  title: "Kind of Blue",
  artist: "Miles Davis",
  year: 1959,
  labels: ["Columbia"],
  genres: ["Jazz"],
  styles: ["Modal"],
  media_condition: null,
  sleeve_condition: null,
  notes: "",
  cover_url: "https://i.discogs.com/cover.jpg",
  thumb_url: "https://i.discogs.com/thumb.jpg",
  owner: "zorglub",
  play_count: 3,
  last_played: "2026-12-01T10:00:00+00:00",
  shelf: { section: "Jazz", rank: 12, of: 25 },
  trigram: "DAV",
};

const SCOPE = {
  key: "account:1",
  name: "anna",
  is_group: false,
  accounts: [{ entry_id: "e1", account_id: "1", username: "anna" }],
  shelving_mode: "artist",
  rediscovery_share: 10,
};

const settle = async (el: { updateComplete: Promise<unknown> }) => {
  for (let i = 0; i < 6; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
  }
};

const flat = (el: Element) => el.textContent!.replace(/\s+/g, " ").trim();

/** Title, then each line under it, as a reader sees them. */
function readLines(root: Element): string[] {
  const title = root.querySelector("h2, .title")!;
  const lines = [...root.querySelectorAll(".record-lines > p")].map(flat);
  return [flat(title), ...lines];
}

async function panelWith(record: VRecord, language: string): Promise<VinylLibraryPanel> {
  const handlers: Record<string, (m: Record<string, unknown>) => unknown> = {
    "vinyl_library/scopes": () => [SCOPE],
    "vinyl_library/records": () => ({ total: 1, records: [record] }),
    "vinyl_library/record": () => record,
    "vinyl_library/pick": () => record,
    "vinyl_library/plays": () => [],
    "vinyl_library/facets": () => ({ genres: [], styles: [], owners: [], decades: [] }),
    "vinyl_library/families": () => ({
      preset: "cross_genre",
      discogs_genres: [],
      families: [],
      unclassified: [],
      presets: [],
      records: 0,
    }),
  };
  const hass: Hass = {
    language,
    user: { is_admin: false },
    callWS: vi.fn(async (m: Record<string, unknown>) => handlers[m.type as string](m) as never),
  };
  const panel = document.createElement("vinyl-library-panel") as VinylLibraryPanel;
  document.body.appendChild(panel);
  panel.hass = hass;
  await settle(panel);
  return panel;
}

async function cardWith(kind: "random" | "rediscovery", record: VRecord, language: string): Promise<DailyCard> {
  const state: DailyState = { kind, scope: "account:1", record, played: false, picked_at: "2026-12-08T04:00:00+00:00" };
  const hass: CardHass = { language, callWS: vi.fn(async () => state as never) };
  const card = document.createElement(`vinyl-library-${kind}-card`) as DailyCard;
  card.setConfig({ type: `custom:vinyl-library-${kind}-card` });
  card.hass = hass;
  document.body.appendChild(card);
  await settle(card);
  return card;
}

beforeEach(() => {
  document.body.innerHTML = "";
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-08T10:00:00Z"));
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
  });
});
afterEach(() => vi.useRealTimers());

/** Every view that shows a record in full: the element that holds all it says about the record. */
type Shown = { name: string; root: (record: VRecord, language: string) => Promise<Element> };
const shown: Shown[] = [
  {
    name: "the random card",
    root: async (r, lang) => (await cardWith("random", r, lang)).shadowRoot!.querySelector(".body")!,
  },
  {
    name: "the rediscovery card",
    root: async (r, lang) => (await cardWith("rediscovery", r, lang)).shadowRoot!.querySelector(".body")!,
  },
  {
    name: "the pop-in of a card",
    root: async (r, lang) => {
      const card = await cardWith("random", r, lang);
      card.shadowRoot!.querySelector<HTMLElement>(".cover-frame")!.click();
      await settle(card);
      return card.shadowRoot!.querySelector(".popin .sheet")!;
    },
  },
  {
    name: "the Pick tab",
    root: async (r, lang) => {
      const panel = await panelWith(r, lang);
      panel.shadowRoot!.querySelector<HTMLElement>('[data-tab="pick"]')!.click();
      await settle(panel);
      panel.shadowRoot!.querySelector<HTMLElement>("#pick")!.click();
      await settle(panel);
      return panel.shadowRoot!.querySelector(".picked")!;
    },
  },
  {
    name: "the pop-in of the panel",
    root: async (r, lang) => {
      const panel = await panelWith(r, lang);
      panel.shadowRoot!.querySelector<HTMLElement>(".record-row")!.click();
      await settle(panel);
      return panel.shadowRoot!.querySelector("dialog.sheet-dialog .sheet")!;
    },
  },
  {
    name: "the list of the collection",
    root: async (r, lang) => {
      localStorage.setItem("vinyl_library.view", "list");
      const panel = await panelWith(r, lang);
      return panel.shadowRoot!.querySelector(".record-row")!;
    },
  },
];
const views = shown.map(({ name, root }) => ({
  name,
  root,
  lines: async (r: VRecord, lang: string) => readLines(await root(r, lang)),
}));

describe("a record says the same things in the same order, whatever the view", () => {
  const english = ["Kind of Blue", "Miles Davis · 1959", "Jazz · Modal", "Jazz · 12 / 25 · DAV", "Last played 7 days ago"];

  it.each(views)("$name: title, artist, kinds, place and trigram, last play", async ({ lines }) => {
    expect(await lines(RECORD, "en")).toEqual(english);
  });

  it.each(views)("$name: says 'Never played' for a record with no play", async ({ lines }) => {
    const never = { ...RECORD, last_played: null, play_count: 0 };
    expect(await lines(never, "en")).toEqual([...english.slice(0, 4), "Never played"]);
  });

  it.each(views)("$name: speaks French, with the non-breaking space before the colon", async ({ lines }) => {
    const got = await lines(RECORD, "fr");
    expect(got.slice(0, 4)).toEqual(["Kind of Blue", "Miles Davis · 1959", "Jazz · Modal", "Jazz · 12 / 25 · DAV"]);
    expect(got[4].replace(/\s/g, "_")).toBe("Dernière_écoute_:_il_y_a_7_jours");
  });

  it.each(views)("$name: leaves out the place when the record has none, and keeps the order", async ({ lines }) => {
    const unplaced = { ...RECORD, shelf: undefined, trigram: undefined };
    expect(await lines(unplaced, "en")).toEqual([english[0], english[1], english[2], english[4]]);
  });

  it.each(views)("$name: does not show the name of the Discogs account that owns it", async ({ root }) => {
    expect((await root(RECORD, "en")).textContent).not.toContain("zorglub");
  });
});
