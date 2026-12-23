import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import "./index";
import { loadLanguage, translator } from "./i18n";
import type { DailyCard } from "./daily-card";
import type { VRecord } from "../api";
import type { CardHass, DailyState } from "./types";

type Handler = (message: Record<string, unknown>) => unknown;

const RECORD: VRecord = {
  labels: [],
  media_condition: null,
  sleeve_condition: null,
  notes: "",
  key: "1:7",
  title: "Kind of Blue",
  artist: "Miles Davis",
  year: 1959,
  genres: ["Jazz"],
  styles: ["Modal"],
  cover_url: "https://i.discogs.com/cover.jpg",
  thumb_url: null,
  owner: "anna",
  play_count: 3,
  last_played: "2026-04-08T10:00:00+00:00",
  shelf: { section: "Jazz", rank: 12, of: 25 },
};

function state(overrides: Partial<DailyState> = {}, record: Partial<VRecord> | null = {}): DailyState {
  return {
    kind: "random",
    scope: "account:1",
    record: record === null ? null : { ...RECORD, ...record },
    played: false,
    picked_at: "2026-12-08T04:00:00+00:00",
    ...overrides,
  };
}

function makeHass(options: { language?: string; handlers?: Record<string, Handler>; initial?: DailyState; connection?: boolean } = {}) {
  const calls: Record<string, unknown>[] = [];
  const subscriptions: { message: Record<string, unknown>; push: (s: DailyState) => void; unsubscribed: boolean }[] = [];
  let current = options.initial ?? state();
  const handlers: Record<string, Handler> = {
    "vinyl_library/daily": () => current,
    "vinyl_library/daily_pick": () => (current = state({ played: false }, { title: "Blue Train", key: "1:8" })),
    "vinyl_library/daily_played": () => (current = { ...current, played: true }),
    "vinyl_library/scopes": () => [
      { key: "account:1", name: "anna" },
      { key: "group:home", name: "Home" },
    ],
    ...options.handlers,
  };
  const hass: CardHass = {
    language: options.language ?? "en",
    callWS: vi.fn(async (message: Record<string, unknown>) => {
      calls.push(message);
      const handler = handlers[message.type as string];
      if (!handler) throw new Error(`unexpected ${String(message.type)}`);
      return handler(message) as never;
    }),
  };
  if (options.connection !== false) {
    hass.connection = {
      subscribeMessage: vi.fn(async (callback: (s: never) => void, message: Record<string, unknown>) => {
        const sub = { message, push: callback as (s: DailyState) => void, unsubscribed: false };
        subscriptions.push(sub);
        callback(current as never);
        return () => {
          sub.unsubscribed = true;
        };
      }) as never,
    };
  }
  return { hass, calls, subscriptions, set: (s: DailyState) => (current = s) };
}

const settle = async (el: HTMLElement) => {
  for (let i = 0; i < 6; i++) {
    await Promise.resolve();
    await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  }
};

async function mount(tag: "random" | "rediscovery", hass: CardHass, config: Record<string, unknown> = {}): Promise<DailyCard> {
  const el = document.createElement(`vinyl-library-${tag}-card`) as DailyCard;
  el.setConfig({ type: `custom:vinyl-library-${tag}-card`, ...config });
  el.hass = hass;
  document.body.appendChild(el);
  await settle(el);
  return el;
}

const $ = <T extends Element>(el: HTMLElement, selector: string) => el.shadowRoot!.querySelector(selector) as T | null;
const text = (el: HTMLElement) => el.shadowRoot!.textContent!.replace(/\s+/g, " ").trim();

beforeAll(async () => {
  await loadLanguage("fr"); // the tests below that speak French: the file of a language arrives before it is shown
});

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("the language of a card", () => {
  it("is English until its file has arrived, then the card draws itself again in it", async () => {
    const { hass } = makeHass({ language: "es" });
    const card = await mount("random", hass);
    await settle(card); // the file arrives while the card is already there
    await new Promise((resolve) => setTimeout(resolve, 50));
    await settle(card);
    expect(text(card)).toContain(translator("es")("markPlayed"));
    expect(translator("es")("markPlayed")).not.toBe(translator("en")("markPlayed"));
  });
});

describe("what the card shows", () => {
  it("shows the cover, title, artist, year, genres and styles of the record", async () => {
    const { hass } = makeHass();
    const card = await mount("random", hass);

    expect($<HTMLImageElement>(card, "img.cover")!.src).toBe("https://i.discogs.com/cover.jpg");
    expect(text(card)).toContain("Kind of Blue");
    expect(text(card)).toContain("Miles Davis · 1959");
    expect(text(card)).toContain("Jazz · Modal");
    expect(text(card)).not.toContain("anna"); // the Discogs account is not part of what a card says
  });

  it("says where the record goes: its category and its place in it", async () => {
    const { hass } = makeHass();
    const card = await mount("random", hass);

    expect($(card, ".place")!.textContent!.replace(/\s+/g, " ").trim()).toBe("Jazz · 12 / 25");
  });

  it("adds the trigram the record is filed under, to find it on the shelf", async () => {
    const { hass } = makeHass({ initial: state({}, { trigram: "DAV" }) });
    const card = await mount("random", hass);

    expect($(card, ".place")!.textContent!.replace(/\s+/g, " ").trim()).toBe("Jazz · 12 / 25 · DAV");
    expect($(card, ".place .trigram")!.textContent).toBe("DAV");
  });

  it("never shows the Discogs 'Non-Music' genre", async () => {
    const { hass } = makeHass({ initial: state({}, { genres: ["Non-Music"], styles: ["Audiobook"] }), language: "fr" });
    const card = await mount("random", hass);

    expect(text(card)).toContain("Autre · Audiobook");
    expect(text(card)).not.toContain("Non-Music");
  });

  it("shows a placeholder instead of a broken image when there is no cover", async () => {
    const { hass } = makeHass({ initial: state({}, { cover_url: null }) });
    const card = await mount("random", hass);

    expect($(card, "img.cover")).toBeNull();
    expect($(card, ".cover-empty")).not.toBeNull();
  });

  it("shows the optional title of the card", async () => {
    const { hass } = makeHass();
    const card = await mount("random", hass, { title: "Tonight" });

    expect($(card, ".card-title")!.textContent).toContain("Tonight");
  });

  it("shows nothing about the shelf when the record has none", async () => {
    const { hass } = makeHass({ initial: state({}, { shelf: undefined }) });
    const card = await mount("random", hass);

    expect($(card, ".place")).toBeNull();
  });
});

describe("the two cards", () => {
  it("random: 'Play something else' once a record is shown", async () => {
    const { hass } = makeHass();
    const card = await mount("random", hass);

    expect($(card, "#again")!.textContent!.trim()).toBe("Play something else");
    expect($(card, "#played")!.textContent!.trim()).toBe("Mark as played");
  });

  it("rediscovery: 'Rediscover something else' once a record is shown", async () => {
    const { hass } = makeHass({ initial: state({ kind: "rediscovery" }) });
    const card = await mount("rediscovery", hass);

    expect($(card, "#again")!.textContent!.trim()).toBe("Rediscover something else");
  });

  it("French labels", async () => {
    const random = await mount("random", makeHass({ language: "fr" }).hass);
    expect($(random, "#again")!.textContent!.trim()).toBe("Écouter autre chose");
    expect($(random, "#played")!.textContent!.trim()).toBe("Indiquer comme écouté");
    document.body.innerHTML = "";
    const other = await mount("rediscovery", makeHass({ language: "fr", initial: state({ kind: "rediscovery" }) }).hass);
    expect($(other, "#again")!.textContent!.trim()).toBe("Redécouvrir autre chose");
  });

  it("with nothing to show yet, the only button invites to pick: 'Play something' / 'Rediscover something'", async () => {
    const random = await mount("random", makeHass({ initial: state({}, null) }).hass);
    expect($(random, "#again")!.textContent!.trim()).toBe("Play something");
    expect($(random, "#played")).toBeNull();
    document.body.innerHTML = "";
    const other = await mount("rediscovery", makeHass({ initial: state({ kind: "rediscovery" }, null) }).hass);
    expect($(other, "#again")!.textContent!.trim()).toBe("Rediscover something");
    document.body.innerHTML = "";
    const fr = await mount("rediscovery", makeHass({ language: "fr", initial: state({ kind: "rediscovery" }, null) }).hass);
    expect($(fr, "#again")!.textContent!.trim()).toBe("Redécouvrir quelque chose");
  });

  it("asks the right kind", async () => {
    const { hass, calls } = makeHass({ initial: state({ kind: "rediscovery" }) });
    const card = await mount("rediscovery", hass);

    $<HTMLButtonElement>(card, "#again")!.click();
    await settle(card);

    expect(calls.find((c) => c.type === "vinyl_library/daily_pick")).toMatchObject({ kind: "rediscovery" });
  });
});

describe("rediscovery shows when it was last played", () => {
  it("'Never played' for a record with no play", async () => {
    const { hass } = makeHass({ initial: state({ kind: "rediscovery" }, { play_count: 0, last_played: null }) });
    const card = await mount("rediscovery", hass);

    expect($(card, ".last-played")!.textContent).toContain("Never played");
  });

  it("'Last played …' with how long ago, in the language of the user", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T10:00:00Z"));
    try {
      const en = await mount("rediscovery", makeHass({ initial: state({ kind: "rediscovery" }) }).hass);
      expect($(en, ".last-played")!.textContent).toContain("Last played 8 months ago");
      document.body.innerHTML = "";
      const fr = await mount("rediscovery", makeHass({ language: "fr", initial: state({ kind: "rediscovery" }) }).hass);
      expect($(fr, ".last-played")!.textContent).toContain("Dernière écoute\u00a0: il y a 8 mois");
      expect($(fr, ".last-played")!.getAttribute("title")).toContain("2026");
    } finally {
      vi.useRealTimers();
    }
  });

  it("says 'today' or 'yesterday' for a recent play and counts days up to a few weeks", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T10:00:00Z"));
    try {
      const cases: [string, string][] = [
        ["2026-12-08T08:00:00+00:00", "today"],
        ["2026-12-07T08:00:00+00:00", "yesterday"],
        ["2026-11-28T08:00:00+00:00", "10 days ago"],
        ["2024-12-08T08:00:00+00:00", "2 years ago"],
      ];
      for (const [when, expected] of cases) {
        document.body.innerHTML = "";
        const card = await mount("rediscovery", makeHass({ initial: state({ kind: "rediscovery" }, { last_played: when }) }).hass);
        expect($(card, ".last-played")!.textContent, when).toContain(expected);
      }
    } finally {
      vi.useRealTimers();
    }
  });

  it("is shown on the random card too, so both cards say the same things", async () => {
    const { hass } = makeHass();
    const card = await mount("random", hass);

    expect($(card, ".last-played")).not.toBeNull();
  });

  it("never shows the Discogs 'Non-Music' as the category of the place", async () => {
    const { hass } = makeHass({
      language: "fr",
      initial: state({}, { genres: ["Non-Music"], shelf: { section: "Non-Music", rank: 1, of: 2 } }),
    });
    const card = await mount("random", hass);

    expect($(card, ".place")!.textContent!.replace(/\s+/g, " ").trim()).toBe("Autre · 1 / 2");
  });
});

describe("marking as played", () => {
  it("logs the play, puts a green border on the cover and says it is played", async () => {
    const { hass, calls } = makeHass();
    const card = await mount("random", hass);
    expect($(card, ".cover-frame")!.classList.contains("played")).toBe(false);

    $<HTMLButtonElement>(card, "#played")!.click();
    await settle(card);

    expect(calls.find((c) => c.type === "vinyl_library/daily_played")).toMatchObject({ kind: "random" });
    expect($(card, ".cover-frame")!.classList.contains("played")).toBe(true);
    const done = $<HTMLButtonElement>(card, "#played")!;
    expect(done.textContent).toContain("Played");
    expect(done.disabled).toBe(true);
    expect(done.classList.contains("secondary")).toBe(true); // same colours as before: the frame is green
    expect(done.classList.contains("done")).toBe(false);
  });

  it("starts green when the record was already played", async () => {
    const { hass } = makeHass({ initial: state({ played: true }) });
    const card = await mount("random", hass);

    expect($(card, ".cover-frame")!.classList.contains("played")).toBe(true);
  });

  it("asking for another record takes the green border off and offers to mark it again", async () => {
    const { hass } = makeHass({ initial: state({ played: true }) });
    const card = await mount("random", hass);

    $<HTMLButtonElement>(card, "#again")!.click();
    await settle(card);

    expect(text(card)).toContain("Blue Train");
    expect($(card, ".cover-frame")!.classList.contains("played")).toBe(false);
    expect($<HTMLButtonElement>(card, "#played")!.disabled).toBe(false);
  });

  it("the other-record button stays available once played", async () => {
    const { hass } = makeHass({ initial: state({ played: true }) });
    const card = await mount("random", hass);

    expect($<HTMLButtonElement>(card, "#again")!.disabled).toBe(false);
  });
});

describe("staying up to date", () => {
  it("follows the record: a change made elsewhere shows at once", async () => {
    const { hass, subscriptions } = makeHass();
    const card = await mount("random", hass);

    subscriptions[0].push(state({}, { title: "Blue Train", key: "1:8" }));
    await settle(card);

    expect(text(card)).toContain("Blue Train");
    expect(subscriptions[0].message).toMatchObject({ type: "vinyl_library/subscribe_daily", kind: "random" });
  });

  it("follows the collection chosen in the card, not the default one", async () => {
    const { hass, subscriptions, calls } = makeHass();
    const card = await mount("random", hass, { collection: "group:home" });

    expect(subscriptions[0].message).toMatchObject({ scope: "group:home" });
    $<HTMLButtonElement>(card, "#again")!.click();
    await settle(card);
    expect(calls.find((c) => c.type === "vinyl_library/daily_pick")).toMatchObject({ scope: "group:home" });
  });

  it("asks for the default collection when none is chosen", async () => {
    const { hass, subscriptions } = makeHass();
    await mount("random", hass);

    expect(subscriptions[0].message.scope).toBeUndefined();
  });

  it("stops following when the card leaves the page, and follows again when it comes back", async () => {
    const { hass, subscriptions } = makeHass();
    const card = await mount("random", hass);

    card.remove();
    expect(subscriptions[0].unsubscribed).toBe(true);
    document.body.appendChild(card);
    await settle(card);
    expect(subscriptions).toHaveLength(2);
    expect(subscriptions[1].unsubscribed).toBe(false);
  });

  it("follows again when the collection is changed in the editor", async () => {
    const { hass, subscriptions } = makeHass();
    const card = await mount("random", hass);

    card.setConfig({ type: "custom:vinyl-library-random-card", collection: "group:home" });
    await settle(card);

    expect(subscriptions[0].unsubscribed).toBe(true);
    expect(subscriptions.at(-1)!.message).toMatchObject({ scope: "group:home" });
  });

  it("does not subscribe twice when Home Assistant sets hass again and again", async () => {
    const { hass, subscriptions } = makeHass();
    const card = await mount("random", hass);

    for (let i = 0; i < 5; i++) card.hass = { ...hass };
    await settle(card);

    expect(subscriptions).toHaveLength(1);
  });

  it("works without a live connection, by asking once", async () => {
    const { hass, calls } = makeHass({ connection: false });
    const card = await mount("random", hass);

    expect(text(card)).toContain("Kind of Blue");
    expect(calls.some((c) => c.type === "vinyl_library/daily")).toBe(true);
  });
});

describe("when something goes wrong", () => {
  it("shows the error and keeps the record", async () => {
    const { hass } = makeHass({
      handlers: {
        "vinyl_library/daily_pick": () => {
          throw new Error("No record matches.");
        },
      },
    });
    const card = await mount("random", hass);

    $<HTMLButtonElement>(card, "#again")!.click();
    await settle(card);

    expect($(card, ".error")!.textContent).toContain("No record matches.");
    expect(text(card)).toContain("Kind of Blue");
  });

  it("disables the buttons while a request is running, so a double tap does one thing", async () => {
    let release: (value: DailyState) => void = () => {};
    const { hass, calls } = makeHass({
      handlers: { "vinyl_library/daily_pick": () => new Promise<DailyState>((resolve) => (release = resolve)) },
    });
    const card = await mount("random", hass);

    $<HTMLButtonElement>(card, "#again")!.click();
    await settle(card);
    expect($<HTMLButtonElement>(card, "#again")!.disabled).toBe(true);
    expect($<HTMLButtonElement>(card, "#played")!.disabled).toBe(true);
    $<HTMLButtonElement>(card, "#again")!.click();
    release(state({}, { title: "Blue Train" }));
    await settle(card);

    expect(calls.filter((c) => c.type === "vinyl_library/daily_pick")).toHaveLength(1);
    expect($<HTMLButtonElement>(card, "#again")!.disabled).toBe(false);
  });

  it("an empty collection shows a short message instead of an empty card", async () => {
    const { hass } = makeHass({ initial: state({}, null) });
    const card = await mount("random", hass);

    expect($(card, "#again")).not.toBeNull();
    expect($(card, "img.cover")).toBeNull();
  });
});

describe("in the dashboard", () => {
  it("both cards are offered in the card picker", () => {
    const cards = (window as unknown as { customCards: { type: string; name: string; description: string }[] }).customCards;
    const types = cards.map((c) => c.type);

    expect(types).toContain("vinyl-library-random-card");
    expect(types).toContain("vinyl-library-rediscovery-card");
    for (const card of cards) {
      expect(card.name).toMatch(/Vinyl Library/);
      expect(card.description.length).toBeGreaterThan(10);
    }
  });

  it("have a stub config, a size for the sections view and a visual editor", async () => {
    const Random = customElements.get("vinyl-library-random-card") as unknown as {
      getStubConfig(): Record<string, unknown>;
      getConfigElement(): HTMLElement;
    };

    expect(Random.getStubConfig()).toEqual({});
    expect(Random.getConfigElement().tagName.toLowerCase()).toBe("vinyl-library-card-editor");
    const { hass } = makeHass();
    const card = await mount("random", hass);
    expect(card.getCardSize()).toBeGreaterThan(2);
    expect(card.getGridOptions()).toMatchObject({ columns: expect.any(Number) });
  });

  it("accepts a bare config", async () => {
    const card = document.createElement("vinyl-library-random-card") as DailyCard;

    expect(() => card.setConfig({ type: "custom:vinyl-library-random-card" })).not.toThrow();
  });
});

describe("the visual editor", () => {
  async function editor(config: Record<string, unknown> = {}, language = "en") {
    const { hass } = makeHass({ language });
    const el = document.createElement("vinyl-library-card-editor") as HTMLElement & {
      setConfig(c: Record<string, unknown>): void;
      hass: CardHass;
      updateComplete: Promise<unknown>;
    };
    el.setConfig({ type: "custom:vinyl-library-random-card", ...config });
    el.hass = hass;
    document.body.appendChild(el);
    await settle(el);
    return el;
  }

  it("offers the collections that exist, and a title", async () => {
    const el = await editor({ collection: "group:home", title: "Tonight" });
    const form = el.shadowRoot!.querySelector("ha-form") as HTMLElement & { schema: { name: string; selector: { select?: { options: { value: string; label: string }[] } } }[]; data: Record<string, unknown> };

    const collection = form.schema.find((s) => s.name === "collection")!;
    expect(collection.selector.select!.options).toEqual([
      { value: "account:1", label: "anna" },
      { value: "group:home", label: "Home" },
    ]);
    expect(form.schema.map((s) => s.name)).toContain("title");
    expect(form.data).toMatchObject({ collection: "group:home", title: "Tonight" });
  });

  it("tells Home Assistant when the config changes, keeping the type", async () => {
    const el = await editor();
    const form = el.shadowRoot!.querySelector("ha-form")!;
    const seen: Record<string, unknown>[] = [];
    el.addEventListener("config-changed", (e) => seen.push((e as CustomEvent).detail.config));

    form.dispatchEvent(new CustomEvent("value-changed", { detail: { value: { collection: "group:home", title: "" } } }));

    expect(seen).toEqual([{ type: "custom:vinyl-library-random-card", collection: "group:home" }]);
  });

  it("labels its fields in the language of the user", async () => {
    const el = await editor({}, "fr");
    const form = el.shadowRoot!.querySelector("ha-form") as HTMLElement & { computeLabel(s: { name: string }): string };

    expect(form.computeLabel({ name: "collection" })).toBe("Collection");
    expect(form.computeLabel({ name: "title" })).toBe("Titre (facultatif)");
  });
});

describe("the detail pop-in", () => {
  const full = (extra: Partial<VRecord> = {}) =>
    state(
      {},
      {
        labels: ["Columbia"],
        trigram: "DAV",
        media_condition: "Near Mint (NM or M-)",
        sleeve_condition: "Very Good Plus (VG+)",
        notes: "Bought in Paris",
        ...extra,
      },
    );
  const popin = (card: HTMLElement) => $<HTMLElement>(card, ".popin");
  const rows = (card: HTMLElement) =>
    Object.fromEntries(
      [...card.shadowRoot!.querySelectorAll(".popin dt")].map((dt) => [
        dt.textContent!.trim(),
        dt.nextElementSibling!.textContent!.replace(/\s+/g, " ").trim(),
      ]),
    );
  const flat = (el: Element | null) => el!.textContent!.replace(/\s+/g, " ").trim();

  it("is closed until the cover is clicked, then shows the whole record", async () => {
    const { hass } = makeHass({ initial: full() });
    const card = await mount("random", hass);
    expect(popin(card)).toBeNull();

    $<HTMLElement>(card, ".cover-frame")!.click();
    await settle(card);

    const body = flat(popin(card));
    expect(body).toContain("Kind of Blue");
    expect(body).toContain("Miles Davis · 1959");
    expect(body).toContain("Columbia");
    expect(body).toContain("Jazz · Modal");
    expect(body).toContain("Jazz · 12 / 25 · DAV");
    expect(rows(card)).toEqual({
      Label: "Columbia",
      Plays: "3",
      "Media condition": "Near Mint (NM or M-)",
      "Sleeve condition": "Very Good Plus (VG+)",
      Notes: "Bought in Paris",
    });
    expect($<HTMLImageElement>(card, ".popin img.big-cover")!.src).toBe("https://i.discogs.com/cover.jpg");
  });

  it("opens from the title too, and from the keyboard", async () => {
    const { hass } = makeHass({ initial: full() });
    const card = await mount("random", hass);

    const title = $<HTMLElement>(card, ".info h2")!;
    title.click();
    await settle(card);
    expect(popin(card)).not.toBeNull();

    $<HTMLButtonElement>(card, ".popin .close")!.click();
    await settle(card);
    const frame = $<HTMLElement>(card, ".cover-frame")!;
    expect(frame.getAttribute("role")).toBe("button");
    expect(frame.tabIndex).toBe(0);
    frame.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    await settle(card);
    expect(popin(card)).not.toBeNull();
  });

  it("closes with the button, Escape, or a click outside the window, but not a click inside", async () => {
    const { hass } = makeHass({ initial: full() });
    const card = await mount("random", hass);
    const open = async () => {
      $<HTMLElement>(card, ".cover-frame")!.click();
      await settle(card);
    };

    await open();
    $<HTMLElement>(card, ".popin .sheet")!.click();
    await settle(card);
    expect(popin(card)).not.toBeNull();

    $<HTMLButtonElement>(card, ".popin .close")!.click();
    await settle(card);
    expect(popin(card)).toBeNull();

    await open();
    popin(card)!.dispatchEvent(new Event("cancel", { cancelable: true }));
    await settle(card);
    expect(popin(card)).toBeNull();

    await open();
    popin(card)!.click();
    await settle(card);
    expect(popin(card)).toBeNull();
  });

  it("leaves out what the record does not have, instead of printing empty lines", async () => {
    const { hass } = makeHass({
      initial: full({ labels: [], notes: "", media_condition: null, sleeve_condition: null, cover_url: null, last_played: null, trigram: undefined }),
    });
    const card = await mount("random", hass);
    $<HTMLElement>(card, ".cover-frame")!.click();
    await settle(card);

    const body = flat(popin(card));
    expect(Object.keys(rows(card))).toEqual(["Plays"]);
    expect($(card, ".popin img.big-cover")).toBeNull();
    expect(body).toContain("Never played");
  });

  it("follows the record when another one is picked while it is open", async () => {
    const { hass } = makeHass({ initial: full() });
    const card = await mount("random", hass);
    $<HTMLElement>(card, ".cover-frame")!.click();
    await settle(card);
    expect(flat(popin(card))).toContain("Last played");

    $<HTMLButtonElement>(card, "#again")!.click();
    await settle(card);
    expect(flat(popin(card))).toContain("Blue Train");
  });

  it("speaks French", async () => {
    const { hass } = makeHass({ initial: full(), language: "fr" });
    const card = await mount("random", hass);
    $<HTMLElement>(card, ".cover-frame")!.click();
    await settle(card);

    expect(Object.keys(rows(card))).toEqual(["Label", "Écoutes", "État du disque", "État de la pochette", "Notes"]);
    expect($<HTMLButtonElement>(card, ".popin .close")!.getAttribute("aria-label")).toBe("Fermer");
  });

  it("works the same on the rediscovery card", async () => {
    const { hass } = makeHass({ initial: { ...full(), kind: "rediscovery" } });
    const card = await mount("rediscovery", hass);
    $<HTMLElement>(card, ".cover-frame")!.click();
    await settle(card);

    expect(flat(popin(card))).toContain("Kind of Blue");
  });

  it("tells the format in the place of a record that is not on the vinyl shelves", async () => {
    const { hass } = makeHass({
      initial: state({}, { shelf: { section: "Rock", rank: 2, of: 5, format: "CD" }, trigram: "BEA" }),
    });
    const card = await mount("random", hass);

    expect($(card, ".place")!.textContent!.replace(/\s+/g, " ").trim()).toBe("CD · Rock · 2 / 5 · BEA");
  });

});

describe("the buttons", () => {
  it("puts the pick on the left, in blue, and 'Mark as played' on the right", async () => {
    const { hass } = makeHass();
    const card = await mount("random", hass);
    const ids = () => [...card.shadowRoot!.querySelectorAll(".actions button")].map((b) => b.id);

    expect(ids()).toEqual(["again", "played"]);
    expect($(card, "#again")!.classList.contains("primary")).toBe(true);
    expect($(card, "#played")!.classList.contains("primary")).toBe(false);
    expect($(card, "#played")!.classList.contains("secondary")).toBe(true);

    $<HTMLButtonElement>(card, "#played")!.click();
    await settle(card);
    expect(ids()).toEqual(["again", "played"]);
    expect($(card, "#again")!.classList.contains("primary")).toBe(true);
    expect($(card, "#played")!.classList.contains("secondary")).toBe(true); // same colours once played
    expect($(card, "#played")!.classList.contains("done")).toBe(false);
  });
});
