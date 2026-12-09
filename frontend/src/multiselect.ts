import { LitElement, css, html, nothing } from "lit";

export interface Option {
  value: string;
  label: string;
  count?: number;
}

const SEARCH_FROM = 8; // a search box is worth it from this many values
const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** A drop-down of check boxes: any ticked value matches. Tells the new selection in `change`. */
export class VlMultiselect extends LitElement {
  static properties = {
    label: { type: String },
    options: { attribute: false },
    selected: { attribute: false },
    searchLabel: { type: String },
    clearLabel: { type: String },
    emptyLabel: { type: String },
    eraseLabel: { type: String },
    _open: { state: true },
    _query: { state: true },
  };
  declare label: string;
  declare options: Option[];
  declare selected: string[];
  declare searchLabel: string;
  declare clearLabel: string;
  declare emptyLabel: string;
  declare eraseLabel: string;
  declare _open: boolean;
  declare _query: string;

  constructor() {
    super();
    this.label = "";
    this.options = [];
    this.selected = [];
    this.searchLabel = "";
    this.clearLabel = "";
    this.emptyLabel = "";
    this.eraseLabel = "";
    this._open = false;
    this._query = "";
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("click", this._outside);
  }

  disconnectedCallback() {
    document.removeEventListener("click", this._outside);
    super.disconnectedCallback();
  }

  private _outside = (event: Event) => {
    if (this._open && !event.composedPath().includes(this)) this._close();
  };

  private _close() {
    this._open = false;
    this._query = "";
  }

  private _erase = () => {
    this._query = "";
    void this.updateComplete.then(() => this.shadowRoot?.querySelector<HTMLInputElement>(".ms-search")?.focus());
  };

  private _emit(selected: string[]) {
    this.dispatchEvent(new CustomEvent("change", { detail: selected, bubbles: true, composed: true }));
  }

  private _toggle(value: string, on: boolean) {
    const rest = this.selected.filter((v) => v !== value);
    this._emit(on ? [...rest, value] : rest);
  }

  /** What is offered, plus any ticked value that is gone from the list, so it can be unticked. */
  private _all(): Option[] {
    const known = new Set(this.options.map((o) => o.value));
    const missing = this.selected.filter((v) => !known.has(v)).map((v) => ({ value: v, label: v }));
    return [...this.options, ...missing];
  }

  /** Keep the list inside the space the panel has: shift it left near the right edge. */
  updated() {
    const list = this.shadowRoot?.querySelector<HTMLElement>(".ms-panel");
    if (!list) return;
    list.style.left = "";
    const root = this.getRootNode();
    const space = (root instanceof ShadowRoot ? root.host : this.parentElement)?.getBoundingClientRect();
    if (!space) return;
    const box = list.getBoundingClientRect();
    const shift = Math.min(0, space.right - 8 - box.right);
    list.style.left = shift ? `${Math.max(shift, space.left - box.left)}px` : "";
  }

  render() {
    const all = this._all();
    const shown = this._query ? all.filter((o) => fold(o.label).includes(fold(this._query))) : all;
    const n = this.selected.length;
    return html`
      <button
        type="button"
        class="ms-toggle ${n ? "active" : ""}"
        aria-expanded=${this._open ? "true" : "false"}
        @click=${() => (this._open ? this._close() : (this._open = true))}
      >
        ${this.label}${n ? html` (${n})` : nothing}
      </button>
      ${this._open
        ? html`<div class="ms-panel" @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this._close()}>
            ${all.length >= SEARCH_FROM
              ? html`<span class="ms-searchbox">
                  <input
                    class="ms-search"
                    type="search"
                    placeholder=${this.searchLabel}
                    .value=${this._query}
                    @input=${(e: Event) => (this._query = (e.target as HTMLInputElement).value)}
                  />
                  ${this._query
                    ? html`<button type="button" class="ms-erase" aria-label=${this.eraseLabel} title=${this.eraseLabel} @click=${this._erase}>×</button>`
                    : nothing}
                </span>`
              : nothing}
            <div class="ms-list">
              ${shown.map(
                (o) => html`<label class="ms-option">
                  <input
                    type="checkbox"
                    data-value=${o.value}
                    .checked=${this.selected.includes(o.value)}
                    @change=${(e: Event) => this._toggle(o.value, (e.target as HTMLInputElement).checked)}
                  />
                  <span>${o.label}</span>
                  ${o.count !== undefined ? html`<small>${o.count}</small>` : nothing}
                </label>`,
              )}
              ${shown.length === 0 ? html`<p class="ms-empty">${this.emptyLabel}</p>` : nothing}
            </div>
            ${n
              ? html`<button type="button" class="ms-clear" @click=${() => this._emit([])}>${this.clearLabel}</button>`
              : nothing}
          </div>`
        : nothing}
    `;
  }

  static styles = css`
    :host { position: relative; display: inline-block; }
    button, input { font: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    button { cursor: pointer; }
    button.active { border-color: var(--primary-color); color: var(--primary-color); }
    .ms-panel { position: absolute; z-index: 10; top: calc(100% + 4px); left: 0; min-width: 240px; max-width: min(92vw, 360px); padding: 8px; display: grid; gap: 8px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25); }
    .ms-searchbox { position: relative; display: block; }
    .ms-search { width: 100%; box-sizing: border-box; padding-right: 34px; }
    .ms-erase { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); padding: 0 8px; border: none; background: none; font-size: 1.3em; line-height: 1.6; color: var(--secondary-text-color); }
    .ms-list { max-height: 260px; overflow: auto; display: grid; gap: 2px; }
    .ms-option { display: flex; align-items: center; gap: 8px; padding: 6px 4px; cursor: pointer; border-radius: 6px; }
    .ms-option:hover { background: var(--secondary-background-color, #eee); }
    .ms-option span { flex: 1; }
    .ms-option small, .ms-empty { color: var(--secondary-text-color); }
    .ms-option input { padding: 0; }
  `;
}

// An open tab loads this module again when Home Assistant reconnects after an update.
if (!customElements.get("vl-multiselect")) customElements.define("vl-multiselect", VlMultiselect);
