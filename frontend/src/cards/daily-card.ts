import { LitElement, css, html, nothing } from "lit";
import { ago, labels, translator } from "./i18n";
import type { VRecord } from "../api";
import { pickCardStyles, placeLine, renderPickCard } from "../pick-card";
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
        ${record.shelf ? html`<p class="place">${placeLine(record)}</p>` : nothing}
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
    return html`
      <ha-card>
        ${this._config.title ? html`<h1 class="card-title">${this._config.title}</h1>` : nothing}
        ${record
          ? renderPickCard({
              record,
              played: state!.played,
              language,
              showLastPlayed: this.kind === "rediscovery",
              text: {
                openDetails: t("openDetails"),
                lastPlayed: t("lastPlayed"),
                neverPlayed: t("neverPlayed"),
                none: "—",
                genreNonMusic: t("genreNonMusic"),
              },
              onOpen: this._show,
            })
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
    ${pickCardStyles}
    ha-card { display: block; padding: 16px; }
    .card-title { margin: 0 0 12px; font-size: 1.2em; font-weight: 500; }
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
    .error { color: var(--error-color, #b00020); margin: 8px 0 0; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
    button { flex: 1 1 140px; font: inherit; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; cursor: pointer; }
    button.primary { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    button:disabled { opacity: 0.6; cursor: default; }
    button.done { background: var(--success-color, #43a047); border-color: var(--success-color, #43a047); color: #fff; opacity: 1; }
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
