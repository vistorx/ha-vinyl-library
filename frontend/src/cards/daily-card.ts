import { LitElement, css, html, nothing } from "lit";
import { ago, labels, translator } from "./i18n";
import type { VRecord } from "../api";
import type { CardConfig, CardHass, DailyState, Kind } from "./types";

/** The Pick tab of the panel as a card: the record to play, marked as played, or another one. */
export abstract class DailyCard extends LitElement {
  static properties = {
    _config: { state: true },
    _state: { state: true },
    _busy: { state: true },
    _error: { state: true },
    _open: { state: true },
  };
  declare _config: CardConfig;
  declare _state: DailyState | null;
  declare _busy: boolean;
  declare _error: string;
  declare _open: boolean;

  abstract get kind(): Kind;

  private _hass?: CardHass;
  private _following = "";
  private _unsubscribe?: () => void;
  private _generation = 0;

  constructor() {
    super();
    this._config = { type: "" };
    this._state = null;
    this._busy = false;
    this._error = "";
    this._open = false;
  }

  set hass(hass: CardHass) {
    const language = this._hass?.language;
    this._hass = hass;
    this._follow();
    if (language !== hass.language) this.requestUpdate();
  }
  get hass(): CardHass | undefined {
    return this._hass;
  }

  setConfig(config: CardConfig) {
    this._config = { ...config };
    this._follow();
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return { columns: 6, rows: "auto", min_columns: 3 };
  }

  static getStubConfig() {
    return {};
  }

  static getConfigElement() {
    return document.createElement("vinyl-library-card-editor");
  }

  connectedCallback() {
    super.connectedCallback();
    this._follow();
  }

  disconnectedCallback() {
    this._stop();
    super.disconnectedCallback();
  }

  private get _scope(): Record<string, string> {
    return this._config.collection ? { scope: this._config.collection } : {};
  }

  private _stop() {
    this._generation++;
    this._unsubscribe?.();
    this._unsubscribe = undefined;
    this._following = "";
  }

  /** Follow the record of this kind and collection; once, whatever the number of hass updates. */
  private _follow() {
    const hass = this._hass;
    if (!hass || !this.isConnected) return;
    const key = `${this.kind}|${this._config.collection ?? ""}`;
    if (key === this._following) return;
    this._stop();
    this._following = key;
    const generation = this._generation;
    const message = { type: "vinyl_library/subscribe_daily", kind: this.kind, ...this._scope };
    if (!hass.connection) {
      void this._run(async () => {
        const state = await hass.callWS<DailyState>({ type: "vinyl_library/daily", kind: this.kind, ...this._scope });
        if (generation === this._generation) this._state = state;
      });
      return;
    }
    void hass.connection
      .subscribeMessage<DailyState>((state) => {
        if (generation === this._generation) this._state = state;
      }, message)
      .then(
        (unsubscribe) => {
          if (generation === this._generation) this._unsubscribe = unsubscribe;
          else unsubscribe();
        },
        (err: { message?: string }) => {
          if (generation === this._generation) this._error = err?.message ?? translator(hass.language)("error");
        },
      );
  }

  private async _run(action: () => Promise<void>) {
    if (this._busy) return;
    this._busy = true;
    this._error = "";
    try {
      await action();
    } catch (err) {
      this._error = (err as { message?: string })?.message ?? translator(this._hass?.language)("error");
    } finally {
      this._busy = false;
    }
  }

  private _again = () =>
    this._run(async () => {
      this._state = await this._hass!.callWS<DailyState>({
        type: "vinyl_library/daily_pick",
        kind: this.kind,
        ...this._scope,
      });
    });

  private _show = () => {
    this._open = true;
  };

  private _hide = () => {
    this._open = false;
  };

  private _onKey = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    this._show();
  };

  /** A modal dialog goes in the browser's top layer: no dashboard container can clip or cover it. */
  updated() {
    const dialog = this.shadowRoot?.querySelector<HTMLDialogElement>("dialog.popin");
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  private _renderPopin(record: VRecord, language: string) {
    const t = translator(language);
    const genreName = (g: string) => (g === "Non-Music" ? t("genreNonMusic") : g);
    const row = (label: string, value: unknown) =>
      value ? html`<dt>${label}</dt><dd>${value}</dd>` : nothing;
    const lastPlayed = record.last_played
      ? html`${t("lastPlayed")} ${ago(record.last_played, language)}`
      : t("neverPlayed");
    return html`<dialog
      class="popin"
      aria-label=${record.title}
      @cancel=${(e: Event) => {
        e.preventDefault();
        this._hide();
      }}
      @click=${(e: Event) => {
        if (e.target === e.currentTarget) this._hide();
      }}
    >
      <div class="sheet">
        <button class="close" aria-label=${t("close")} @click=${this._hide}>×</button>
        ${record.cover_url ? html`<img class="big-cover" src=${record.cover_url} alt="" />` : nothing}
        <h2>${record.title}</h2>
        <p>${record.artist} · ${record.year || "—"}</p>
        <p class="muted">${[...record.genres.map(genreName), ...record.styles].join(" · ")}</p>
        ${record.shelf ? html`<p class="place">${this._place(record)}</p>` : nothing}
        <dl>
          ${row(t("label"), record.labels.join(", "))}
          ${row(t("owner"), record.owner)}
          <dt>${t("plays")}</dt><dd>${record.play_count} · ${lastPlayed}</dd>
          ${row(t("mediaCondition"), record.media_condition)}
          ${row(t("sleeveCondition"), record.sleeve_condition)}
          ${row(t("notes"), record.notes)}
        </dl>
      </div>
    </dialog>`;
  }

  private _place(record: VRecord) {
    const shelf = record.shelf!;
    return html`<strong>${shelf.section}</strong> · ${shelf.rank} / ${shelf.of}${record.trigram
      ? html` · <span class="trigram">${record.trigram}</span>`
      : nothing}`;
  }

  private _markPlayed = () =>
    this._run(async () => {
      this._state = await this._hass!.callWS<DailyState>({
        type: "vinyl_library/daily_played",
        kind: this.kind,
        ...this._scope,
      });
    });

  render() {
    const language = this._hass?.language ?? "en";
    const t = translator(language);
    const names = labels(this.kind);
    const state = this._state;
    const record = state?.record ?? null;
    const genreName = (g: string) => (g === "Non-Music" ? t("genreNonMusic") : g);
    return html`
      <ha-card>
        ${this._config.title ? html`<h1 class="card-title">${this._config.title}</h1>` : nothing}
        ${record
          ? html`<div class="body">
              <div
                class="cover-frame ${state!.played ? "played" : ""}"
                role="button"
                tabindex="0"
                aria-label=${t("openDetails")}
                @click=${this._show}
                @keydown=${this._onKey}
              >
                ${record.cover_url
                  ? html`<img class="cover" src=${record.cover_url} alt="" />`
                  : html`<div class="cover-empty"></div>`}
              </div>
              <div class="info">
                <h2 class="open" @click=${this._show}>${record.title}</h2>
                <p>${record.artist} · ${record.year || "—"}</p>
                <p class="muted">${[...record.genres.map(genreName), ...record.styles].join(" · ")}</p>
                ${record.shelf
                  ? html`<p class="place" title=${record.shelf.section}>
                      <strong>${record.shelf.section}</strong> · ${record.shelf.rank} / ${record.shelf.of}${record.trigram
                        ? html` · <span class="trigram">${record.trigram}</span>`
                        : nothing}
                    </p>`
                  : nothing}
                ${this.kind === "rediscovery"
                  ? html`<p
                      class="last-played muted"
                      title=${record.last_played
                        ? new Date(record.last_played).toLocaleDateString(language, { dateStyle: "long" })
                        : ""}
                    >
                      ${record.last_played
                        ? html`${t("lastPlayed")} ${ago(record.last_played, language)}`
                        : t("neverPlayed")}
                    </p>`
                  : nothing}
                <p class="muted owner">${record.owner}</p>
              </div>
            </div>`
          : nothing}
        ${this._error ? html`<p class="error">${this._error}</p>` : nothing}
        ${this._open && record ? this._renderPopin(record, language) : nothing}
        <div class="actions">
          ${record
            ? html`<button id="played" class=${state!.played ? "done" : "primary"} ?disabled=${this._busy || state!.played} @click=${this._markPlayed}>
                ${state!.played ? t("played") : t("markPlayed")}
              </button>`
            : nothing}
          <button id="again" class=${record ? "" : "primary"} ?disabled=${this._busy} @click=${this._again}>
            ${record ? t(names.again) : t(names.first)}
          </button>
        </div>
      </ha-card>
    `;
  }

  static styles = css`
    ha-card { display: block; padding: 16px; }
    .card-title { margin: 0 0 12px; font-size: 1.2em; font-weight: 500; }
    .body { display: flex; gap: 16px; align-items: flex-start; }
    .cover-frame { flex: 0 0 38%; max-width: 220px; aspect-ratio: 1; border-radius: 10px; border: 4px solid transparent; box-sizing: border-box; overflow: hidden; background: var(--secondary-background-color, #eee); transition: border-color 0.3s; }
    .cover-frame.played { border-color: var(--success-color, #43a047); }
    img.cover, .cover-empty { display: block; width: 100%; height: 100%; object-fit: cover; }
    .cover-frame { cursor: pointer; }
    .cover-frame:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .info h2.open { cursor: pointer; }
    dialog.popin { padding: 0; border: none; border-radius: 16px; width: min(92vw, 440px); max-height: 90vh; overflow: auto; background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4); }
    dialog.popin::backdrop { background: rgba(0, 0, 0, 0.6); }
    .sheet { position: relative; padding: 16px 20px 20px; }
    .sheet img.big-cover { display: block; width: 100%; height: auto; border-radius: 10px; margin-bottom: 12px; }
    .sheet h2 { margin: 0 0 4px; font-size: 1.3em; font-weight: 500; overflow-wrap: anywhere; }
    .sheet p { margin: 2px 0; overflow-wrap: anywhere; }
    .sheet dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 14px 0 0; }
    .sheet dt { color: var(--secondary-text-color); }
    .sheet dd { margin: 0; overflow-wrap: anywhere; white-space: pre-line; }
    button.close { position: absolute; top: 10px; right: 10px; z-index: 1; flex: none; width: 36px; height: 36px; padding: 0; border-radius: 50%; font-size: 1.4em; line-height: 1; background: var(--card-background-color, #fff); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4); }
    .info { min-width: 0; flex: 1; }
    .info h2 { margin: 0 0 4px; font-size: 1.25em; font-weight: 500; overflow-wrap: anywhere; }
    .info p { margin: 2px 0; overflow-wrap: anywhere; }
    .muted { color: var(--secondary-text-color); font-size: 0.9em; }
    .place { margin-top: 8px; padding: 4px 10px; display: inline-block; border-radius: 999px; background: var(--secondary-background-color, #eee); }
    .trigram { font-family: monospace; font-weight: 600; letter-spacing: 0.05em; }
    .error { color: var(--error-color, #b00020); margin: 8px 0 0; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
    button { flex: 1 1 140px; font: inherit; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; cursor: pointer; }
    button.primary { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    button:disabled { opacity: 0.6; cursor: default; }
    button.done { background: var(--success-color, #43a047); border-color: var(--success-color, #43a047); color: #fff; opacity: 1; }
    @media (max-width: 420px) { .body { flex-direction: column; } .cover-frame { flex-basis: auto; width: 70%; max-width: none; align-self: center; } }
  `;
}

export class RandomCard extends DailyCard {
  get kind(): Kind {
    return "random";
  }
}

export class RediscoveryCard extends DailyCard {
  get kind(): Kind {
    return "rediscovery";
  }
}
