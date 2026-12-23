import { LitElement, html } from "lit";
import { loadLanguage, translator } from "./i18n";
import type { CardConfig, CardHass } from "./types";

/** The visual editor of both cards: which collection, and an optional title. */
export class CardEditor extends LitElement {
  static properties = {
    _config: { state: true },
    _scopes: { state: true },
  };
  declare _config: CardConfig;
  declare _scopes: { key: string; name: string }[];
  private _hass?: CardHass;
  private _asked = false;

  constructor() {
    super();
    this._config = { type: "" };
    this._scopes = [];
  }

  set hass(hass: CardHass) {
    const language = this._hass?.language;
    this._hass = hass;
    this.requestUpdate();
    if (language !== hass.language) {
      void loadLanguage(hass.language).then((arrived) => arrived && this.requestUpdate());
    }
    if (!this._asked) {
      this._asked = true;
      void hass
        .callWS<{ key: string; name: string }[]>({ type: "vinyl_library/scopes" })
        .then((scopes) => (this._scopes = scopes))
        .catch(() => (this._asked = false));
    }
  }

  setConfig(config: CardConfig) {
    this._config = { ...config };
  }

  private _label = (field: { name: string }) => {
    const t = translator(this._hass?.language);
    return field.name === "collection" ? t("collection") : t("titleOptional");
  };

  private _changed = (event: CustomEvent<{ value: Record<string, unknown> }>) => {
    const config: Record<string, unknown> = { ...this._config, ...event.detail.value };
    for (const key of ["collection", "title"]) if (!config[key]) delete config[key];
    this._config = config as unknown as CardConfig;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  };

  render() {
    const schema = [
      {
        name: "collection",
        selector: {
          select: { mode: "dropdown", options: this._scopes.map((s) => ({ value: s.key, label: s.name })) },
        },
      },
      { name: "title", selector: { text: {} } },
    ];
    return html`<ha-form
      .hass=${this._hass}
      .data=${this._config}
      .schema=${schema}
      .computeLabel=${this._label}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}
