import { LitElement, type TemplateResult, css, html, nothing } from "lit";
import {
  Api,
  type FamiliesOverview,
  type Family,
  MEDIA_GRADES,
  SHELVING_MODES,
  SLEEVE_GRADES,
  type Hass,
  type Play,
  type Facets,
  type Filters,
  type Scope,
  type ShelvingResult,
  type SortArtist,
  type Stats,
  type VRecord,
} from "./api";
import { translator, type Key } from "./i18n";
import { resolveLanguage } from "./locales/resolve";
import { plural } from "./plural";
import "./multiselect";
import { pickCardStyles, renderPickCard, renderRecordLines, type PickCardText } from "./pick-card";

type Tab = "collection" | "pick" | "shelving" | "stats";
const PAGE = 50;
const SHEET_MARK = "vinylSheet";
const VIEW_KEY = "vinyl_library.view";

/** Covers or list: kept on this device, and never a reason to fail when the browser refuses storage. */
function readView(): "grid" | "list" {
  try {
    return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
}

export class VinylLibraryPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    panel: { attribute: false },
    _scopes: { state: true },
    _scope: { state: true },
    _tab: { state: true },
    _records: { state: true },
    _total: { state: true },
    _offset: { state: true },
    _query: { state: true },
    _selected: { state: true },
    _plays: { state: true },
    _picked: { state: true },
    _filters: { state: true },
    _facets: { state: true },
    _notPlayedDays: { state: true },
    _lastRediscovery: { state: true },
    _pickedPlayed: { state: true },
    _shelving: { state: true },
    _allTogether: { state: true },
    _families: { state: true },
    _choices: { state: true },
    _editing: { state: true },
    _view: { state: true },
    _filtersOpen: { state: true },
    _showRayons: { state: true },
    _showArtists: { state: true },
    _sortArtists: { state: true },
    _draft: { state: true },
    _stats: { state: true },
    _message: { state: true },
    _syncing: { state: true },
    _error: { state: true },
  };

  declare hass: Hass;
  declare narrow: boolean;
  declare panel: unknown;
  declare _scopes: Scope[];
  declare _scope: string;
  declare _tab: Tab;
  declare _records: VRecord[];
  declare _total: number;
  declare _offset: number;
  declare _query: string;
  declare _selected: VRecord | null;
  declare _plays: Play[];
  declare _picked: VRecord | null;
  declare _filters: Filters;
  declare _facets: Facets;
  declare _notPlayedDays: string;
  declare _lastRediscovery: boolean;
  declare _pickedPlayed: boolean;
  declare _shelving: ShelvingResult | null;
  declare _allTogether: boolean;
  declare _families: FamiliesOverview | null;
  declare _choices: Family[];
  declare _editing: boolean;
  declare _view: "grid" | "list";
  declare _filtersOpen: boolean;
  declare _showRayons: boolean;
  declare _showArtists: boolean;
  declare _sortArtists: SortArtist[];
  declare _draft: Family[];
  declare _stats: Stats | null;
  declare _message: string;
  declare _syncing: boolean;
  declare _error: string;

  private _api?: Api;
  private _booted = false;

  constructor() {
    super();
    this._scopes = [];
    this._scope = "";
    this._tab = "collection";
    this._records = [];
    this._total = 0;
    this._offset = 0;
    this._query = "";
    this._selected = null;
    this._plays = [];
    this._picked = null;
    this._filters = {};
    this._facets = { genres: [], styles: [], owners: [], decades: [], formats: [] };
    this._notPlayedDays = "";
    this._lastRediscovery = false;
    this._pickedPlayed = false;
    this._shelving = null;
    this._allTogether = false;
    this._families = null;
    this._choices = [];
    this._editing = false;
    this._view = readView();
    this._filtersOpen = false;
    this._showRayons = false;
    this._showArtists = false;
    this._sortArtists = [];
    this._draft = [];
    this._stats = null;
    this._message = "";
    this._error = "";
    this._syncing = false;
  }

  private get api(): Api {
    this._api ??= new Api(this.hass);
    return this._api;
  }
  private get t() {
    return translator(this.hass?.language);
  }
  private get admin(): boolean {
    return !!this.hass?.user?.is_admin;
  }

  /**
   * Home Assistant hands over a new `hass` every time any entity changes. The panel draws only the
   * language and the role from it, so an update that changes neither is not worth a redraw.
   */
  shouldUpdate(changed: Map<string, unknown>): boolean {
    if (changed.size !== 1 || !changed.has("hass")) return true;
    const before = changed.get("hass") as Hass | undefined;
    return (
      !before ||
      before.language !== this.hass?.language ||
      !!before.user?.is_admin !== this.admin
    );
  }

  willUpdate(changed: Map<string, unknown>) {
    if (changed.has("hass") && this.hass && !this._booted) {
      this._booted = true;
      this._api = new Api(this.hass);
      void this._boot();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    // A page reload keeps the marker of a sheet that no longer exists: forget it.
    if (history.state?.[SHEET_MARK]) history.replaceState(null, "");
    window.addEventListener("popstate", this._onPopState);
    window.addEventListener("keydown", this._onKey);
  }

  disconnectedCallback() {
    window.removeEventListener("popstate", this._onPopState);
    window.removeEventListener("keydown", this._onKey);
    super.disconnectedCallback();
  }

  // ---------- navigation: a record sheet is a step in the browser history, so that the back
  // button (browser, phone, Home Assistant app) closes it instead of leaving the panel, and the
  // list under it stays where it was.
  private _sheetPushed = false;
  private _savedScroll: [HTMLElement, number][] = [];

  private _onPopState = (event: PopStateEvent) => {
    const key = event.state?.[SHEET_MARK] as string | undefined;
    if (key && !this._selected) {
      // Forward: reopen the sheet that back had closed.
      this._sheetPushed = true;
      void this._showRecord(key);
    } else if (this._selected && this._sheetPushed) {
      this._sheetPushed = false;
      void this._hideSheet();
    }
  };

  private _onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape" && this._selected) this._closeRecord();
  };

  /** Everything that scrolls around the panel: the page, or a container Home Assistant gives us. */
  private _scrollers(): HTMLElement[] {
    const found: HTMLElement[] = [];
    let node: Node | null = this;
    while (node) {
      if (node instanceof HTMLElement && node.scrollHeight > node.clientHeight) {
        if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) found.push(node);
      }
      node = (node as Element).assignedSlot ?? node.parentNode ?? (node as ShadowRoot).host ?? null;
    }
    const page = document.scrollingElement as HTMLElement | null;
    if (page && page.scrollHeight > page.clientHeight && !found.includes(page)) found.push(page);
    return found;
  }

  private _rememberScroll() {
    this._savedScroll = this._scrollers().map((el) => [el, el.scrollTop]);
  }

  private _restoreScroll() {
    for (const [el, top] of this._savedScroll) el.scrollTop = top;
    this._savedScroll = [];
  }

  /** Close the sheet the way the user would: through the history, so both stay in step. */
  private async _closeRecord() {
    if (this._sheetPushed) history.back();
    else await this._hideSheet();
  }

  /** Close the sheet without touching the history (it is already popped, or never pushed). */
  private async _hideSheet() {
    this._selected = null;
    await this.updateComplete;
    this._restoreScroll();
    // The list is shown at once as it was; what the sheet may have changed is fetched quietly.
    if (this._tab === "shelving") void this._run(() => this._loadShelving());
  }

  /** Leave the sheet because something else takes over (tab, account, removal). */
  private _dropSheet() {
    this._selected = null;
    this._savedScroll = [];
    if (this._sheetPushed) {
      this._sheetPushed = false;
      history.back();
    }
  }

  // ---------- data
  private async _run(action: () => Promise<void>) {
    this._error = "";
    try {
      await action();
    } catch (err) {
      this._error = (err as { message?: string })?.message ?? this.t("error");
    }
  }

  private async _boot() {
    await this._run(async () => {
      this._scopes = await this.api.scopes();
      this._scope = this._scopes[0]?.key ?? "";
      await this._loadFacets();
      await this._loadRecords();
    });
  }

  /** What can be ticked: only what the account(s) really hold. */
  private async _loadFacets() {
    if (!this._scope) return;
    this._facets = await this.api.facets(this._scope);
  }

  /** A change of filter: back to the first page, then reload what is showing. */
  private _setFilters(change: Partial<Record<keyof Filters, unknown[]>>) {
    const next: Record<string, unknown> = { ...this._filters, ...change };
    for (const key of Object.keys(next)) if ((next[key] as unknown[]).length === 0) delete next[key];
    this._filters = next as Filters;
    this._offset = 0;
    if (this._tab === "collection") void this._run(() => this._loadRecords());
  }

  /** Read the filters as they are now, not as they were at the last redraw. */
  private _toggleDecade(decade: number) {
    const now = this._filters.decades ?? [];
    this._setFilters({ decades: now.includes(decade) ? now.filter((d) => d !== decade) : [...now, decade] });
  }

  private _clearFilters = () => this._setFilters({ genres: [], styles: [], owners: [], decades: [], formats: [] });

  private async _loadRecords() {
    if (!this._scope) return;
    const result = await this.api.records({
      scope: this._scope,
      query: this._query || undefined,
      ...this._filters,
      offset: this._offset,
      limit: PAGE,
    });
    this._records = result.records;
    this._total = result.total;
  }

  private _setScope = async (event: Event) => {
    this._scope = (event.target as HTMLSelectElement).value;
    this._offset = 0;
    this._picked = null;
    this._filters = {}; // another account has other genres, styles and decades
    this._dropSheet();
    await this._run(async () => {
      await this._loadFacets();
      await this._refreshCurrentTab();
    });
  };

  private async _refreshCurrentTab() {
    if (this._tab === "collection") await this._loadRecords();
    if (this._tab === "shelving") await this._loadShelving();
    if (this._tab === "stats") this._stats = await this.api.stats(this._scope);
  }

  /** Pull what is new from Discogs now instead of waiting for the next automatic refresh. */
  private _sync = async () => {
    this._syncing = true;
    this._message = "";
    await this._run(async () => {
      const { added, removed, failed } = await this.api.sync();
      await this._loadFacets();
      await this._refreshCurrentTab();
      if (failed.length) this._error = `${this.t("syncFailed")} ${failed.join(", ")}`;
      else this._message = this.t("synced").replace("{added}", `${added}`).replace("{removed}", `${removed}`);
    });
    this._syncing = false;
  };

  private _currentMode(): string {
    return this._scopes.find((s) => s.key === this._scope)?.shelving_mode ?? "artist";
  }

  private async _loadShelving(mode?: string) {
    this._shelving = this._allTogether
      ? await this.api.shelving("all", mode ?? this._shelving?.mode ?? this._currentMode())
      : await this.api.shelving(this._scope, mode);
    const overview = await this.api.families();
    this._families = overview;
    if (!this._editing) this._draft = overview.families.map((f) => ({ ...f, styles: [...f.styles] }));
  }

  private async _toggleAll(event: Event) {
    this._allTogether = (event.target as HTMLInputElement).checked;
    await this._run(() => this._loadShelving(this._shelving?.mode));
  }

  // ---------- families
  private _adopt(overview: FamiliesOverview) {
    this._families = overview;
    this._draft = overview.families.map((f) => ({ ...f, styles: [...f.styles] }));
  }

  private _toggleFamilies() {
    this._editing = !this._editing;
    if (this._editing && this._families) this._adopt(this._families);
  }

  private async _setRayon(id: string, enabled: boolean) {
    await this._run(async () => {
      const overview = await this.api.setRayon(id, enabled);
      this._families = overview;
      await this._loadShelving();
    });
  }

  private _patchFamily(id: string, patch: Partial<Family>) {
    this._draft = this._draft.map((f) => (f.id === id ? { ...f, ...patch } : f));
  }

  /** The name of a shelf in the language of Home Assistant; a shelf you named yourself keeps your name. */
  private _familyLabel(f: Family): string {
    const names = f.names ?? {};
    return names[resolveLanguage(this.hass.language, Object.keys(names))] ?? f.name;
  }

  private _renameFamily(f: Family, value: string) {
    if (value !== this._familyLabel(f)) this._patchFamily(f.id, { name: value, names: {} });
  }

  private _moveFamily(id: string, by: number) {
    const from = this._draft.findIndex((f) => f.id === id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= this._draft.length) return;
    const next = [...this._draft];
    [next[from], next[to]] = [next[to], next[from]];
    this._draft = next;
  }

  private _addFamily() {
    let n = this._draft.length + 1;
    while (this._draft.some((f) => f.id === `family_${n}`)) n++;
    this._draft = [
      ...this._draft,
      {
        id: `family_${n}`,
        name: this.t("familyNew"),
        names: {},
        styles: [],
        genres: [],
        enabled: true,
        priority: Math.max(0, ...this._draft.map((f) => f.priority)) + 1,
        count: 0,
      },
    ];
  }

  private _toggleGenre(id: string, genre: string, on: boolean) {
    const family = this._draft.find((f) => f.id === id);
    if (!family) return;
    const rest = family.genres.filter((g) => g !== genre);
    this._patchFamily(id, { genres: on ? [...rest, genre].sort() : rest });
  }

  private _fileStyle(style: string, familyId: string) {
    if (!familyId) return;
    const target = this._draft.find((f) => f.id === familyId);
    if (target) this._patchFamily(familyId, { styles: [...target.styles, style] });
  }

  private _unclassified() {
    const taken = new Set(this._draft.flatMap((f) => f.styles));
    return (this._families?.unclassified ?? []).filter((u) => !taken.has(u.style));
  }

  private async _saveFamilies() {
    await this._run(async () => {
      const families = this._draft.map(({ count: _count, ...f }) => f);
      this._adopt(await this.api.setFamilies(families));
      await this._loadShelving();
      this._message = this.t("familiesSaved");
    });
  }

  private async _resetShelves() {
    if (!window.confirm(this.t("confirmReset"))) return;
    await this._run(async () => {
      this._adopt(await this.api.applyPreset("genre_groups"));
      await this._loadShelving();
    });
  }

  private async _setOverride(event: Event) {
    const family = (event.target as HTMLSelectElement).value || null;
    await this._run(async () => {
      await this.api.setFamilyOverride(this._selected!.key, family);
      await this._openRecord(this._selected!.key);
    });
  }

  private _goTab(tab: Tab) {
    this._tab = tab;
    this._dropSheet();
    this._message = "";
    void this._run(() => this._refreshCurrentTab());
  }

  private async _openRecord(key: string) {
    const opening = this._selected === null;
    if (opening) this._rememberScroll();
    await this._showRecord(key);
    if (opening && this._selected && !this._sheetPushed) {
      history.pushState({ [SHEET_MARK]: key }, "");
      this._sheetPushed = true;
    }
  }

  private async _showRecord(key: string) {
    await this._run(async () => {
      this._selected = await this.api.record(key);
      this._plays = await this.api.plays(key);
      if (this.admin) this._choices = (await this.api.families()).families;
    });
  }

  private async _wasPlayed(key: string, timestamp?: string) {
    await this._run(async () => {
      await this.api.logPlay(key, timestamp);
      if (this._selected?.key === key) await this._openRecord(key);
      if (this._picked?.key === key) {
        this._picked = await this.api.record(key);
        this._pickedPlayed = true;
      }
    });
  }

  private async _pick(rediscovery: boolean) {
    this._lastRediscovery = rediscovery;
    this._pickedPlayed = false;
    await this._run(async () => {
      this._picked = await this.api.pick(
        this._scope,
        { ...this._filters, ...(this._notPlayedDays ? { not_played_days: Number(this._notPlayedDays) } : {}) },
        rediscovery,
      );
    });
  }

  private _accountName(accountId: string): string {
    for (const scope of this._scopes) {
      const found = scope.accounts.find((a) => a.account_id === accountId);
      if (found) return found.username;
    }
    return accountId;
  }

  /** The words the shared record lines need. */
  private _cardText(): PickCardText {
    const t = this.t;
    return {
      openDetails: t("openDetails"),
      lastPlayed: t("lastPlayed"),
      neverPlayed: t("neverPlayed"),
      none: t("none"),
      genreNonMusic: t("genreNonMusic"),
    };
  }

  private _genreName(genre: string): string {
    return genre === "Non-Music" ? this.t("genreNonMusic") : genre;
  }

  private _q(selector: string): Element | null {
    return this.renderRoot.querySelector(selector);
  }

  private async _saveRecord(event: Event) {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement);
    const fields: Record<string, string> = {};
    for (const name of ["media_condition", "sleeve_condition"]) {
      const value = form.get(name);
      if (typeof value === "string" && value !== "") fields[name] = value;
    }
    const notes = form.get("notes");
    if (typeof notes === "string" && notes !== this._selected!.notes) fields.notes = notes;
    if (Object.keys(fields).length === 0) return;
    await this._run(async () => {
      await this.api.updateRecord(this._selected!.key, fields);
      await this._openRecord(this._selected!.key);
    });
  }

  private async _removeRecord(key: string) {
    if (!window.confirm(this.t("confirmRemove"))) return;
    await this._run(async () => {
      await this.api.remove(key);
      this._dropSheet();
      await this._loadRecords();
    });
  }

  private async _setMode(mode: string) {
    await this._run(async () => {
      if (this._allTogether) {
        await this._loadShelving(mode);
        return;
      }
      await this.api.setSetting(this._scope, "shelving_mode", mode);
      this._scopes = await this.api.scopes();
      await this._loadShelving();
    });
  }

  // ---------- rendering
  render() {
    const t = this.t;
    return html`
      <div class="page">
        <header>
          <h1>${t("title")}</h1>
          ${this._scopes.length > 1
            ? html`<select id="scope" @change=${this._setScope}>
                ${this._scopes.map(
                  (s) => html`<option value=${s.key} ?selected=${s.key === this._scope}>${s.name}</option>`,
                )}
              </select>`
            : nothing}
          <button class="sync pill" ?disabled=${this._syncing} @click=${this._sync}>
            ${t(this._syncing ? "syncing" : "sync")}
          </button>
        </header>
        <nav>
          ${this._tabButton("collection", "tabCollection")}
          ${this._tabButton("pick", "tabPick")} ${this._tabButton("shelving", "tabShelving")}
          ${this._tabButton("stats", "tabStats")}
        </nav>
        ${this._error ? html`<p class="error">${this._error}</p>` : nothing}
        ${this._message ? html`<p class="message">${this._message}</p>` : nothing}
        ${this._tab === "collection" ? this._renderCollection() : nothing}
        ${this._tab === "pick" ? this._renderPick() : nothing}
        ${this._tab === "shelving" ? this._renderShelving() : nothing}
        ${this._tab === "stats" ? this._renderStats() : nothing}
        ${this._selected ? this._renderDetail(this._selected) : nothing}
      </div>
    `;
  }

  private _tabButton(tab: Tab, label: Key) {
    return html`<button
      class="tab ${this._tab === tab ? "active" : ""}"
      data-tab=${tab}
      @click=${() => this._goTab(tab)}
    >
      ${this.t(label)}
    </button>`;
  }

  private _setView(view: "grid" | "list") {
    this._view = view;
    try {
      localStorage.setItem(VIEW_KEY, view);
    } catch {
      /* the choice just is not kept */
    }
  }

  private _openOnKey = (key: string) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      void this._openRecord(key);
    }
  };

  private _renderCollection() {
    const t = this.t;
    const chosen = this._chosenFilters();
    const grid = this._view === "grid";
    return html`
      <div class="tools">
        ${this._clearable(
          "clear-search",
          this._query,
          () => this._setQuery(""),
          html`<input
            id="search"
            placeholder=${t("search")}
            .value=${this._query}
            @input=${(e: Event) => this._setQuery((e.target as HTMLInputElement).value)}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === "Escape" && this._query) this._setQuery("");
            }}
          />`,
          "search",
        )}
        <button
          type="button"
          id="filters-toggle"
          class="pill"
          aria-expanded=${this._filtersOpen ? "true" : "false"}
          aria-controls="filters-panel"
          @click=${() => (this._filtersOpen = !this._filtersOpen)}
        >
          ${t("filtersButton")}${chosen.length ? html` <span class="filters-count">${chosen.length}</span>` : nothing}
        </button>
        <span class="seg" role="group">
          <button
            type="button"
            id="view-grid"
            aria-pressed=${grid ? "true" : "false"}
            title=${t("viewCovers")}
            aria-label=${t("viewCovers")}
            @click=${() => this._setView("grid")}
          >
            ▦
          </button>
          <button
            type="button"
            id="view-list"
            aria-pressed=${grid ? "false" : "true"}
            title=${t("viewList")}
            aria-label=${t("viewList")}
            @click=${() => this._setView("list")}
          >
            ☰
          </button>
        </span>
      </div>
      <div id="filters-panel" class="filters-panel" ?hidden=${!this._filtersOpen}>${this._renderFilters()}</div>
      ${chosen.length
        ? html`<div class="chosen">
            ${chosen.map(
              (c) => html`<button
                type="button"
                class="active-chip"
                data-filter=${c.name}
                data-value=${String(c.value)}
                title=${t("removeFilter")}
                @click=${() => this._removeFilter(c.name, c.value)}
              >
                ${c.label} ×
              </button>`,
            )}
          </div>`
        : nothing}
      <p class="count">${plural(t("records"), this._total, this.hass.language)}</p>
      ${this._records.length === 0
        ? html`<p>${t("noRecords")}</p>`
        : html`<ul class="records ${grid ? "grid" : "list"}">
            ${this._records.map((r) => (grid ? this._renderCell(r) : this._renderRow(r)))}
          </ul>`}
      <div class="pager">
        <button ?disabled=${this._offset === 0} @click=${() => this._page(-PAGE)}>${t("previous")}</button>
        <button ?disabled=${this._offset + PAGE >= this._total} @click=${() => this._page(PAGE)}>
          ${t("next")}
        </button>
      </div>
    `;
  }

  private _renderCell(r: VRecord) {
    const src = r.cover_url ?? r.thumb_url;
    return html`<li
      class="record-row cell"
      data-key=${r.key}
      role="button"
      tabindex="0"
      @click=${() => this._openRecord(r.key)}
      @keydown=${this._openOnKey(r.key)}
    >
      <div class="cover">
        ${src ? html`<img src=${src} loading="lazy" alt="" />` : nothing}
        ${r.trigram ? html`<span class="tri">${r.trigram}</span>` : nothing}
      </div>
      <strong class="t" title=${r.title}>${r.title}</strong>
      <span class="a">${r.artist} · ${r.year || this.t("none")}</span>
    </li>`;
  }

  private _renderRow(r: VRecord) {
    return html`<li
      class="record-row"
      data-key=${r.key}
      role="button"
      tabindex="0"
      @click=${() => this._openRecord(r.key)}
      @keydown=${this._openOnKey(r.key)}
    >
      ${r.thumb_url ? html`<img class="thumb" src=${r.thumb_url} loading="lazy" alt="" />` : html`<div class="thumb"></div>`}
      <div class="meta">
        <strong class="title">${r.title}</strong>
        ${renderRecordLines(r, this.hass.language, this._cardText())}
      </div>
      <span class="chip">${r.play_count}</span>
    </li>`;
  }

  /** What is ticked, value by value, to show it as chips that can be removed one at a time. */
  private _chosenFilters(): { name: keyof Filters; value: string | number; label: string }[] {
    const f = this._filters;
    const owners = new Map(this._facets.owners.map((o) => [o.value, o.label]));
    const out: { name: keyof Filters; value: string | number; label: string }[] = [];
    for (const g of f.genres ?? []) out.push({ name: "genres", value: g, label: this._genreName(g) });
    for (const st of f.styles ?? []) out.push({ name: "styles", value: st, label: st });
    for (const o of f.owners ?? []) out.push({ name: "owners", value: o, label: owners.get(o) ?? o });
    for (const fm of f.formats ?? []) out.push({ name: "formats", value: fm, label: fm });
    for (const d of f.decades ?? []) out.push({ name: "decades", value: d, label: d === 0 ? this.t("noYear") : `${d}s` });
    return out;
  }

  private _removeFilter(name: keyof Filters, value: string | number) {
    const current = (this._filters[name] ?? []) as (string | number)[];
    this._setFilters({ [name]: current.filter((v) => v !== value) });
  }

  private _setQuery(value: string) {
    this._query = value;
    this._offset = 0;
    void this._run(() => this._loadRecords());
  }

  /** A field with a button that empties it in one tap, shown only when there is something to empty. */
  private _clearable(
    id: string,
    value: string,
    clear: () => void,
    field: TemplateResult,
    fieldId: string,
  ) {
    const focusField = () => this.renderRoot.querySelector<HTMLInputElement>(`#${fieldId}`)?.focus();
    return html`<span class="clearable">
      ${field}
      ${value
        ? html`<button
            type="button"
            id=${id}
            class="clear-input"
            aria-label=${this.t("erase")}
            title=${this.t("erase")}
            @click=${() => {
              clear();
              void this.updateComplete.then(focusField);
            }}
          >
            ×
          </button>`
        : nothing}
    </span>`;
  }

  /** The same filters on every tab: genres, styles, owners (when there are several), decades. */
  private _renderFilters() {
    const t = this.t;
    const f = this._filters;
    const fx = this._facets;
    const common = { searchLabel: t("filterSearch"), clearLabel: t("clearSelection"), emptyLabel: t("noChoice") };
    const picker = (name: "genres" | "styles" | "owners" | "formats", label: Key, options: { value: string; label: string; count: number }[]) => html`
      <vl-multiselect
        data-filter=${name}
        .label=${t(label)}
        .options=${options}
        .selected=${f[name] ?? []}
        .searchLabel=${common.searchLabel}
        .eraseLabel=${t("erase")}
        .clearLabel=${common.clearLabel}
        .emptyLabel=${common.emptyLabel}
        @change=${(e: CustomEvent<string[]>) => this._setFilters({ [name]: e.detail })}
      ></vl-multiselect>`;
    const active = Object.values(f).some((v) => v && v.length > 0);
    return html`
      <div class="filters">
        ${picker("genres", "genres", fx.genres.map((g) => ({ value: g.value, label: this._genreName(g.value), count: g.count })))}
        ${picker("styles", "styles", fx.styles.map((s) => ({ value: s.value, label: s.value, count: s.count })))}
        ${fx.owners.length > 1 ? picker("owners", "owners", fx.owners) : nothing}
        ${(fx.formats?.length ?? 0) > 1 ? picker("formats", "formats", fx.formats!.map((x) => ({ value: x.value, label: x.value, count: x.count }))) : nothing}
        ${active ? html`<button type="button" id="clear-filters" @click=${this._clearFilters}>${t("clearFilters")}</button>` : nothing}
      </div>
      ${fx.decades.length > 1
        ? html`<div class="decades" role="group" aria-label=${t("decades")}>
            ${fx.decades.map((d) => {
              const on = (f.decades ?? []).includes(d.value);
              return html`<button
                type="button"
                class="decade-chip ${on ? "on" : ""}"
                data-decade=${d.value}
                aria-pressed=${on ? "true" : "false"}
                @click=${() => this._toggleDecade(d.value)}
              >
                ${d.value === 0 ? t("noYear") : `${d.value}s`} <small>${d.count}</small>
              </button>`;
            })}
          </div>`
        : nothing}
    `;
  }

  private _page(delta: number) {
    this._offset = Math.max(0, this._offset + delta);
    void this._run(() => this._loadRecords());
  }

  private _gradeOptions(grades: string[], current: string | null) {
    return html`<option value=""></option>${grades.map(
      (g) => html`<option value=${g} ?selected=${g === current}>${g}</option>`,
    )}`;
  }

  private _renderDetail(r: VRecord) {
    const t = this.t;
    return html`<dialog
      class="sheet-dialog"
      aria-label=${r.title}
      @cancel=${(e: Event) => e.preventDefault()}
      @click=${(e: Event) => {
        if (e.target === e.currentTarget) void this._closeRecord();
      }}
    >
      <div class="sheet">
        <button id="close-sheet" class="close" aria-label=${t("close")} title=${t("close")} @click=${() => this._closeRecord()}>
          ×
        </button>
        ${r.cover_url ? html`<img class="cover" src=${r.cover_url} alt="" />` : nothing}
        <section class="detail">
          <div>
            <h2>${r.title}</h2>
            ${renderRecordLines(r, this.hass.language, this._cardText())}
            <label>${t("playedAt")}<input id="played-at" type="datetime-local" /></label>
            <button
              id="was-played"
              class="secondary"
              @click=${() => {
                const value = (this._q("#played-at") as HTMLInputElement | null)?.value;
                void this._wasPlayed(r.key, value ? new Date(value).toISOString() : undefined);
              }}
            >
              ${t("markPlayed")}
            </button>
          </div>
        </section>
        <dl>
          ${r.labels.length ? html`<dt>${t("label")}</dt><dd>${r.labels.join(", ")}</dd>` : nothing}
          <dt>${t("plays")}</dt><dd>${r.play_count}</dd>
          <dt>${t("mediaCondition")}</dt><dd>${r.media_condition ?? t("none")}</dd>
          <dt>${t("sleeveCondition")}</dt><dd>${r.sleeve_condition ?? t("none")}</dd>
          <dt>${t("notes")}</dt><dd>${r.notes || t("none")}</dd>
        </dl>
        ${this.admin
          ? html`<details class="edit">
              <summary>${t("edit")}</summary>
              <form id="edit" @submit=${this._saveRecord}>
                <label>${t("mediaCondition")}
                  <select name="media_condition">${this._gradeOptions(MEDIA_GRADES, r.media_condition)}</select>
                </label>
                <label>${t("sleeveCondition")}
                  <select name="sleeve_condition">${this._gradeOptions(SLEEVE_GRADES, r.sleeve_condition)}</select>
                </label>
                <label>${t("notes")}<textarea name="notes" .value=${r.notes}></textarea></label>
                <button type="submit">${t("save")}</button>
                <button type="button" class="danger" id="remove-record" @click=${() => this._removeRecord(r.key)}>
                  ${t("remove")}
                </button>
              </form>
              ${this._renderOverride(r)} ${r.sort_key ? this._renderSortEditor(r) : nothing}
            </details>`
          : nothing}
        <h3>${t("plays")}</h3>
        <ul class="plays">
          ${this._plays.map(
            (p) => html`<li>
              ${new Date(p.played_at).toLocaleString(this.hass.language)}
              <button class="delete-play" @click=${() => this._deletePlay(p.id, r.key)}>${t("deletePlay")}</button>
            </li>`,
          )}
        </ul>
      </div>
    </dialog>`;
  }

  /** A modal dialog goes in the browser's top layer: nothing in Home Assistant can clip or cover it. */
  updated() {
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog.sheet-dialog");
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  private _renderOverride(r: VRecord) {
    return html`<label class="override">${this.t("familyOverride")}
      <select id="family-override" @change=${this._setOverride}>
        <option value="" ?selected=${!r.family_override}>${this.t("familyAuto")}</option>
        ${this._choices
          .filter((f) => f.enabled || f.id === r.family_override)
          .map(
            (f) => html`<option value=${f.id} ?selected=${f.id === r.family_override}>${this._familyLabel(f)}</option>`,
          )}
      </select>
    </label>`;
  }

  private _renderSortEditor(r: VRecord) {
    const t = this.t;
    return html`<form class="sort-editor" @submit=${(e: Event) => this._saveSort(e, r)}>
      <h3>${t("sortedUnder")}</h3>
      <p><small>${t("sortHelp")}</small></p>
      <label>${t("sortName")}
        <input id="sort-name" name="name" .value=${r.sort_name ?? ""} />
      </label>
      <label>${t("sortTrigram")}
        <input id="sort-trigram" name="trigram" maxlength="3" size="4" .value=${r.trigram ?? ""} />
      </label>
      <button type="submit" id="sort-save">${t("sortSave")}</button>
      ${r.sort_overridden
        ? html`<button type="button" id="sort-reset" @click=${() => this._correctSort(r, r.sort_key!, null, null)}>
            ${t("sortReset")}
          </button>`
        : nothing}
    </form>`;
  }

  private async _saveSort(event: Event, r: VRecord) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const name = (form.querySelector("#sort-name") as HTMLInputElement).value.trim();
    const trigram = (form.querySelector("#sort-trigram") as HTMLInputElement).value.trim();
    // Only what the user changed is sent: a new name lets the trigram follow, a new trigram is forced.
    const nameChanged = name !== (r.sort_name ?? "");
    const trigramChanged = trigram.toUpperCase() !== (r.trigram ?? "");
    await this._correctSort(
      r,
      r.sort_key!,
      nameChanged ? name : null,
      trigramChanged ? trigram.toUpperCase() : null,
    );
  }

  private async _correctSort(r: VRecord | null, key: string, name: string | null, trigram: string | null) {
    await this._run(async () => {
      await this.api.setSortOverride(key, name, trigram);
      if (r) await this._openRecord(r.key);
      if (this._showArtists) this._sortArtists = (await this.api.sortArtists()).artists;
      if (this._tab === "shelving") await this._loadShelving();
    });
  }

  private async _toggleArtists() {
    this._showArtists = !this._showArtists;
    if (!this._showArtists) return;
    await this._run(async () => {
      this._sortArtists = (await this.api.sortArtists()).artists;
    });
  }

  private _renderArtists() {
    const t = this.t;
    return html`<section id="artists" class="artists">
      <p><small>${t("artistsHelp")}</small></p>
      ${this._sortArtists.map(
        (a) => html`<div class="artist-row ${a.overridden ? "corrected" : ""}" data-key=${a.key}>
          <input
            class="artist-trigram"
            maxlength="3"
            size="4"
            aria-label=${t("sortTrigram")}
            .value=${a.trigram}
            ?disabled=${!this.admin}
            @change=${(e: Event) =>
              this._correctSort(null, a.key, null, (e.target as HTMLInputElement).value.trim().toUpperCase() || null)}
          />
          <span class="artist-name">${a.artist}</span>
          <small>${a.name !== a.artist ? `→ ${a.name} · ` : ""}${plural(t("artistRecords"), a.records, this.hass.language)}</small>
          ${this.admin && a.overridden
            ? html`<button class="artist-reset" @click=${() => this._correctSort(null, a.key, null, null)}>
                ${t("sortReset")}
              </button>`
            : nothing}
        </div>`,
      )}
    </section>`;
  }

  private async _deletePlay(id: string, key: string) {
    await this._run(async () => {
      await this.api.deletePlay(id);
      await this._openRecord(key);
    });
  }

  private _renderPick() {
    const t = this.t;
    const picked = this._picked;
    const f = this._filters;
    const refined = Object.values(f).reduce((n, v) => n + (v?.length ?? 0), 0) + (this._notPlayedDays ? 1 : 0);
    return html`
      <div class="pickcard card">
        ${picked
          ? html`<section class="picked">
              ${renderPickCard({
                record: picked,
                played: this._pickedPlayed,
                language: this.hass.language,
                text: this._cardText(),
                onOpen: () => this._openRecord(picked.key),
              })}
            </section>`
          : nothing}
        <div class="actions pick-actions">
          <button id="pick" class="primary" @click=${() => this._pick(false)}>
            ${picked && !this._lastRediscovery ? t("reroll") : t("pick")}
          </button>
          <button id="rediscover" class="primary" @click=${() => this._pick(true)}>
            ${picked && this._lastRediscovery ? t("rediscoverAgain") : t("rediscover")}
          </button>
          ${picked
            ? html`<button
                id="picked-was-played"
                class="secondary"
                ?disabled=${this._pickedPlayed}
                @click=${() => this._wasPlayed(picked.key)}
              >
                ${this._pickedPlayed ? t("played") : t("markPlayed")}
              </button>`
            : nothing}
        </div>
      </div>
      <details class="refine">
        <summary class="pill">
          ${t("refine")}${refined ? html` <span class="filters-count">${refined}</span>` : nothing}
        </summary>
        ${this._renderFilters()}
        <div class="filters">
          ${this._clearable(
            "clear-days",
            this._notPlayedDays,
            () => (this._notPlayedDays = ""),
            html`<input
              id="pick-days"
              type="number"
              min="0"
              placeholder=${t("notPlayedDays")}
              .value=${this._notPlayedDays}
              @input=${(e: Event) => (this._notPlayedDays = (e.target as HTMLInputElement).value)}
              @change=${(e: Event) => (this._notPlayedDays = (e.target as HTMLInputElement).value)}
            />`,
            "pick-days",
          )}
        </div>
      </details>
    `;
  }

  private _renderShelving() {
    const t = this.t;
    const scope = this._scopes.find((s) => s.key === this._scope);
    const mode = this._shelving?.mode ?? scope?.shelving_mode ?? "artist";
    const modeLabel = (m: string) => t(`mode${m[0].toUpperCase()}${m.slice(1)}` as Key);
    const settings = this.admin
      ? html`<details class="settings">
          <summary class="pill">${t("settings")}</summary>
          ${this._renderRayons(mode)} ${this._renderFamilies()}
        </details>`
      : nothing;
    return html`
      <div class="modes">
        <span class="seg" role="group" aria-label=${t("shelvingMode")}>
          ${SHELVING_MODES.map(
            (m) => html`<button
              type="button"
              data-mode=${m}
              aria-pressed=${m === mode ? "true" : "false"}
              ?disabled=${!this.admin && !this._allTogether}
              @click=${() => this._setMode(m)}
            >
              ${modeLabel(m)}
            </button>`,
          )}
        </span>
        <span class="modes-extra">
          ${this._scopes.length > 1
            ? html`<label class="all inline">
                <input id="all-accounts" type="checkbox" .checked=${this._allTogether} @change=${this._toggleAll} />
                ${t("allAccounts")}
              </label>`
            : nothing}
          <button id="artists-toggle" class="pill" aria-pressed=${this._showArtists} @click=${this._toggleArtists}>
            ${t("artistsTitle")}
          </button>
        </span>
      </div>
      ${settings} ${this._showArtists ? this._renderArtists() : nothing}
      ${this._showArtists
        ? nothing
        : (this._shelving?.sections ?? []).map(
            (s, index, all) => html`${s.format && s.format !== all[index - 1]?.format
                ? html`<h2 class="format-head">
                    ${s.format}
                    (${all.filter((o) => o.format === s.format).reduce((n, o) => n + o.count, 0)})
                  </h2>`
                : nothing}<details class="shelf" ?open=${index === 0}>
              <summary>
                <h3>
                  ${s.label}
                  <small>(${s.count} · ${s.first_rank}–${s.last_rank}${s.span && s.count >= 8 ? html` · ${s.span}` : nothing})</small>
                </h3>
                <span class="chev" aria-hidden="true">›</span>
              </summary>
              <ol start=${s.first_rank}>
                ${s.records.map(
                  (r) => html`<li
                    class="shelf-record"
                    data-key=${r.key}
                    role="button"
                    tabindex="0"
                    @click=${() => this._openRecord(r.key)}
                    @keydown=${this._openOnKey(r.key)}
                  >
                    <span class="trigram">${r.trigram ?? ""}</span>
                    <span class="what">${r.title} — ${r.artist}${this._allTogether ? html` <small>(${this._accountName(r.account_id)})</small>` : nothing}</span>
                    <span class="rank">${r.rank}</span>
                  </li>`,
                )}
              </ol>
            </details>`,
          )}
    `;
  }

  private _renderRayons(mode: string) {
    const overview = this._families;
    if (!this.admin || mode !== "genre" || !overview || overview.preset === "custom") return nothing;
    const t = this.t;
    const rayons = overview.families.filter((f) => f.optional);
    const on = rayons.filter((f) => f.enabled).length;
    return html`
      <div class="actions">
        <button id="rayons-toggle" @click=${() => (this._showRayons = !this._showRayons)}>
          ${t("rayonsTitle")} (${on}/${rayons.length})
        </button>
      </div>
      ${this._showRayons
        ? html`<section id="rayons" class="rayons">
            <p><small>${t("rayonsHelp")}</small></p>
            ${rayons.map(
              (f) => html`<label class="rayon inline">
                <input
                  type="checkbox"
                  data-rayon=${f.id}
                  .checked=${f.enabled}
                  @change=${(e: Event) => this._setRayon(f.id, (e.target as HTMLInputElement).checked)}
                />
                ${this._familyLabel(f)} <small>(${plural(t("familyRecords"), f.count ?? 0, this.hass.language)})</small>
              </label>`,
            )}
          </section>`
        : nothing}
    `;
  }

  private _renderFamilies() {
    const t = this.t;
    const overview = this._families;
    const toggle = html`<button id="families-toggle" @click=${() => this._toggleFamilies()}>
      ${t("familiesToggle")}
    </button>`;
    if (!overview || !this._editing) return html`<div class="actions">${toggle}</div>`;
    return html`
      <div class="actions">${toggle}</div>
      <section id="families" class="families">
        <h3>${t("familiesTitle")}</h3>
        <p><small>${t("familiesHelp")}</small></p>
        <div class="actions">
          <button id="preset-reset" @click=${() => this._resetShelves()}>${t("resetShelves")}</button>
        </div>
        ${this._draft.map(
          (f, index) => html`<div class="family" data-family=${f.id}>
            <label class="inline">
              <input
                class="f-enabled"
                type="checkbox"
                .checked=${f.enabled}
                @change=${(e: Event) => this._patchFamily(f.id, { enabled: (e.target as HTMLInputElement).checked })}
              />
              ${t("familyEnabled")}
            </label>
            <label>${t("familyName")}
              <input
                class="f-name"
                .value=${this._familyLabel(f)}
                @change=${(e: Event) => this._renameFamily(f, (e.target as HTMLInputElement).value)}
              />
            </label>
            <label>${t("familyPriority")}
              <input
                class="f-priority"
                type="number"
                .value=${String(f.priority)}
                @change=${(e: Event) => this._patchFamily(f.id, { priority: Number((e.target as HTMLInputElement).value) })}
              />
            </label>
            <fieldset class="genres">
              <legend>${t("familyGenres")}</legend>
              ${overview.discogs_genres.map(
                (g) => html`<label class="inline">
                  <input
                    type="checkbox"
                    class="f-genre"
                    data-genre=${g}
                    .checked=${f.genres.includes(g)}
                    @change=${(e: Event) => this._toggleGenre(f.id, g, (e.target as HTMLInputElement).checked)}
                  />
                  ${this._genreName(g)}
                </label>`,
              )}
            </fieldset>
            <label>${t("familyStyles")}
              <textarea
                class="f-styles"
                .value=${f.styles.join(", ")}
                @change=${(e: Event) =>
                  this._patchFamily(f.id, {
                    styles: (e.target as HTMLTextAreaElement).value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })}
              ></textarea>
            </label>
            <small>${plural(t("familyRecords"), f.count ?? 0, this.hass.language)}</small>
            <div class="actions">
              <button class="f-up" ?disabled=${index === 0} @click=${() => this._moveFamily(f.id, -1)}>${t("familyUp")}</button>
              <button class="f-down" ?disabled=${index === this._draft.length - 1} @click=${() => this._moveFamily(f.id, 1)}>${t("familyDown")}</button>
              <button class="f-delete danger" @click=${() => (this._draft = this._draft.filter((x) => x.id !== f.id))}>${t("familyDelete")}</button>
            </div>
          </div>`,
        )}
        <div class="actions">
          <button id="family-add" @click=${() => this._addFamily()}>${t("familyAdd")}</button>
          <button id="families-save" @click=${() => this._saveFamilies()}>${t("familiesSave")}</button>
        </div>
        ${this._unclassified().length
          ? html`<h4>${t("familiesUnclassified")}</h4>
              <ul class="unclassified">
                ${this._unclassified().map(
                  (u) => html`<li data-style=${u.style}>
                    ${u.style} <small>(${u.count})</small>
                    <select @change=${(e: Event) => this._fileStyle(u.style, (e.target as HTMLSelectElement).value)}>
                      <option value="">${t("familiesAddTo")}</option>
                      ${this._draft.map((f) => html`<option value=${f.id}>${this._familyLabel(f)}</option>`)}
                    </select>
                  </li>`,
                )}
              </ul>`
          : nothing}
      </section>
    `;
  }

  private _renderStats() {
    const t = this.t;
    const s = this._stats;
    if (!s) return nothing;
    const top = (title: Key, items: { name: string; plays: number }[]) => html`
      <section>
        <h3>${t(title)}</h3>
        <ol>${items.map((i) => html`<li>${i.name} <small>(${i.plays})</small></li>`)}</ol>
      </section>
    `;
    const figure = (label: Key, value: string | number, id?: string) =>
      html`<div class="figure"><dd id=${id ?? nothing}>${value}</dd><dt>${t(label)}</dt></div>`;
    return html`
      <dl class="figures">
        ${figure("statsRecords", s.records, "stat-records")} ${figure("statsNever", `${s.never_played_share} %`)}
        ${figure("statsWeek", s.plays_week)} ${figure("statsMonth", s.plays_month)}
        ${figure("statsYear", s.plays_year)} ${figure("statsTotal", s.plays_total)}
      </dl>
      <div class="tops">
        ${top("topRecords", s.top_records)} ${top("topArtists", s.top_artists)} ${top("topGenres", s.top_genres)}
      </div>
    `;
  }

  static styles = css`
    :host { display: block; padding: 16px; color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, sans-serif); }
    .page { max-width: 1100px; margin: 0 auto; }
    .muted { color: var(--secondary-text-color); }

    /* header and tabs: text and an underline, no filled buttons */
    header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; justify-content: space-between; }
    header h1 { margin: 0 auto 4px 0; font-size: 1.4em; font-weight: 500; }
    nav { display: flex; gap: 22px; margin: 4px 0 16px; border-bottom: 1px solid var(--divider-color, #ddd); overflow-x: auto; scrollbar-width: none; }
    nav::-webkit-scrollbar { display: none; }
    button.tab { background: none; border: 0; border-bottom: 2px solid transparent; border-radius: 0; padding: 10px 0 8px; color: var(--secondary-text-color); white-space: nowrap; flex: none; }
    button.tab:hover { color: var(--primary-text-color); }
    button.tab.active { background: none; color: var(--primary-text-color); border-bottom-color: var(--primary-color); font-weight: 600; }
    button.tab:hover:not(:disabled) { border-color: transparent; }
    button.tab.active:hover:not(:disabled) { border-bottom-color: var(--primary-color); }

    /* controls */
    button, select, input, textarea { font: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    button { cursor: pointer; }
    button:hover:not(:disabled) { border-color: var(--secondary-text-color); }
    button:focus-visible, li[role="button"]:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    button.primary { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
    button.danger { color: var(--error-color, #b00020); }
    button.pill { border-radius: 999px; padding: 8px 16px; }
    .filters-count { display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 5px; margin-left: 4px; border-radius: 999px; background: var(--primary-color); color: var(--text-primary-color, #fff); font-size: 0.75em; }
    .seg { display: inline-flex; border: 1px solid var(--divider-color, #ccc); border-radius: 999px; overflow: hidden; background: var(--card-background-color, #fff); }
    .seg button { border: 0; border-radius: 0; background: none; padding: 8px 14px; color: var(--secondary-text-color); }
    .seg button[aria-pressed="true"] { color: var(--primary-text-color); background: color-mix(in srgb, var(--primary-color) 18%, transparent); font-weight: 600; }

    /* toolbar and filters */
    .tools { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0 0 10px; }
    .tools .clearable { flex: 1 1 140px; min-width: 0; }
    .tools .clearable input { border-radius: 999px; padding-left: 16px; }
    .filters, .actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
    .filters input { flex: 1 1 160px; }
    .filters-panel { border: 1px solid var(--divider-color, #ddd); border-radius: 12px; padding: 12px; margin: 0 0 10px; background: var(--card-background-color, #fff); }
    .filters-panel[hidden] { display: none; }
    .filters-panel .filters, .filters-panel .decades { margin: 0 0 8px; }
    .chosen { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 8px; }
    button.active-chip { border: 0; border-radius: 999px; padding: 4px 12px; background: color-mix(in srgb, var(--primary-color) 16%, transparent); }
    .clearable { position: relative; flex: 1 1 160px; display: flex; }
    .clearable input { flex: 1; min-width: 0; padding-right: 34px; }
    button.clear-input { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); padding: 0 8px; border: none; background: none; font-size: 1.3em; line-height: 1.6; color: var(--secondary-text-color); }
    .decades { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
    button.decade-chip { border-radius: 999px; padding: 4px 12px; }
    button.decade-chip.on { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    button.decade-chip small { opacity: 0.7; }
    .count { margin: 4px 0 12px; color: var(--secondary-text-color); }

    /* place and trigram */
    .place { display: inline-block; margin-top: 2px; padding: 2px 10px; border-radius: 999px; background: var(--secondary-background-color, #eee); font-size: 0.9em; }
    .trigram { font-family: monospace; font-weight: 600; letter-spacing: 0.05em; }

    /* the wall of covers */
    ul.records { list-style: none; padding: 0; margin: 0; }
    ul.records.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(138px, 1fr)); gap: 18px 14px; }
    li.cell { display: block; min-width: 0; cursor: pointer; }
    li.cell .cover { position: relative; aspect-ratio: 1; border-radius: 6px; overflow: hidden; background: var(--secondary-background-color, #eee); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25); transition: transform 0.15s, box-shadow 0.15s; }
    li.cell:hover .cover, li.cell:focus-visible .cover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35); }
    li.cell .cover img { display: block; width: 100%; height: 100%; object-fit: cover; }
    li.cell .tri { position: absolute; left: 6px; bottom: 6px; padding: 4px 6px; border-radius: 4px; background: rgba(0, 0, 0, 0.65); color: #fff; font: 600 11px/1 monospace; letter-spacing: 0.06em; }
    li.cell .t, li.cell .a { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    li.cell .t { margin-top: 8px; font-weight: 600; }
    li.cell .a { color: var(--secondary-text-color); font-size: 0.9em; }
    @media (prefers-reduced-motion: reduce) { li.cell .cover { transition: none; } }

    /* the list */
    li.record-row:not(.cell), li.result-row { display: flex; gap: 12px; align-items: center; padding: 8px 4px; border-bottom: 1px solid var(--divider-color, #ddd); cursor: pointer; }
    li.record-row:not(.cell):hover { background: color-mix(in srgb, var(--primary-text-color) 5%, transparent); }
    li.record-row .meta { min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; flex: 1; }
    .format-head { font-size: 1.05em; margin: 18px 0 6px; padding-bottom: 4px; border-bottom: 1px solid var(--divider-color, #ccc); }
    li.record-row .record-lines p { font-size: 0.9em; }
    .thumb { width: 48px; height: 48px; object-fit: cover; border-radius: 4px; background: var(--secondary-background-color, #eee); flex: none; }
    .chip { background: var(--secondary-background-color, #eee); border-radius: 12px; padding: 2px 10px; }
    li.shelf-record { cursor: pointer; }
    li.shelf-record:hover, li.shelf-record:focus { background: var(--secondary-background-color, #eee); }

    /* the record, in a pop-in */
    dialog.sheet-dialog { padding: 0; border: none; border-radius: 16px; width: min(94vw, 460px); max-height: 92vh; overflow: auto; background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45); }
    dialog.sheet-dialog::backdrop { background: rgba(0, 0, 0, 0.6); }
    .sheet { position: relative; padding: 16px 20px 20px; }
    .sheet img.cover { display: block; width: min(100%, 320px); height: auto; margin: 0 auto 14px; border-radius: 10px; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35); }
    .sheet h2 { margin: 0 0 4px; font-size: 1.3em; font-weight: 500; overflow-wrap: anywhere; }
    .sheet p { margin: 2px 0; overflow-wrap: anywhere; }
    .sheet dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 14px 0 0; }
    .sheet dt { color: var(--secondary-text-color); }
    .sheet dd { margin: 0; overflow-wrap: anywhere; white-space: pre-line; }
    .sheet h3 { margin: 16px 0 6px; font-size: 1em; }
    .sheet ul.plays { list-style: none; padding: 0; margin: 0; }
    .sheet ul.plays li { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 4px 0; border-bottom: 1px solid var(--divider-color, #ddd); }
    button.close { position: absolute; top: 12px; right: 12px; z-index: 1; width: 36px; height: 36px; padding: 0; border-radius: 50%; font-size: 1.4em; line-height: 1; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4); }
    .detail { display: flex; gap: 16px; flex-wrap: wrap; margin: 4px 0; }
    .detail > div { min-width: 0; flex: 1; }
    .detail label { margin: 8px 0 4px; }
    details.edit { margin-top: 14px; border-top: 1px dashed var(--divider-color, #ccc); padding-top: 10px; }
    details.edit > summary { cursor: pointer; font-weight: 600; padding: 4px 0; }
    .sort-editor { margin: 12px 0; }
    .sort-editor label { display: block; margin: 8px 0; }

    /* shelving */
    .modes { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin: 0 0 12px; }
    .modes-extra { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .seg button:disabled { opacity: 0.6; cursor: default; }
    details.settings { margin: 0 0 12px; }
    details.settings > summary { display: inline-block; cursor: pointer; list-style: none; border: 1px solid var(--divider-color, #ccc); border-radius: 999px; padding: 8px 16px; background: var(--card-background-color, #fff); }
    details.settings > summary:hover { border-color: var(--secondary-text-color); }
    details.settings > summary::-webkit-details-marker { display: none; }
    details.settings[open] > summary { margin-bottom: 8px; }
    details.shelf { border-top: 1px solid var(--divider-color, #ddd); }
    details.shelf > summary { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 4px; cursor: pointer; list-style: none; }
    details.shelf > summary::-webkit-details-marker { display: none; }
    details.shelf h3 { margin: 0; font-size: 1.15em; font-weight: 600; }
    details.shelf h3 small { font-weight: 400; color: var(--secondary-text-color); font-size: 0.75em; margin-left: 6px; }
    details.shelf .chev { color: var(--secondary-text-color); transition: transform 0.15s; }
    details.shelf[open] .chev { transform: rotate(90deg); }
    details.shelf ol { list-style: none; margin: 0; padding: 0 4px 10px; }
    li.shelf-record { display: grid; grid-template-columns: 3.2em 1fr auto; gap: 12px; align-items: baseline; padding: 6px 8px; border-radius: 6px; }
    li.shelf-record .what { min-width: 0; overflow-wrap: anywhere; }
    li.shelf-record .rank { color: var(--secondary-text-color); font-size: 0.85em; }
    @media (prefers-reduced-motion: reduce) { details.shelf .chev { transition: none; } }

    /* the pick: the same card as on the dashboard */
    ${pickCardStyles}
    .pickcard.card { border: 1px solid var(--divider-color, #ddd); border-radius: 14px; padding: 16px; margin: 0 0 14px; background: var(--card-background-color, #fff); }
    .pick-actions { margin-top: 16px; }
    .pick-actions button { flex: 1 1 140px; padding: 10px 14px; border-radius: 10px; }
    button.secondary { background: transparent; color: var(--primary-text-color); border-color: var(--divider-color, #727272); }
    button.secondary:disabled { opacity: 0.7; }
    button:disabled { cursor: default; }
    details.refine > summary { display: inline-block; cursor: pointer; list-style: none; border: 1px solid var(--divider-color, #ccc); border-radius: 999px; padding: 8px 16px; background: var(--card-background-color, #fff); }
    details.refine > summary::-webkit-details-marker { display: none; }
    details.refine > summary:hover { border-color: var(--secondary-text-color); }
    details.refine[open] > summary { margin-bottom: 10px; }

    form { display: grid; gap: 8px; max-width: 480px; }
    label { display: grid; gap: 4px; }
    .artist-row { display: flex; gap: 8px; align-items: center; padding: 4px 0; flex-wrap: wrap; }
    .artist-row.corrected .artist-trigram { border-color: var(--primary-color, #03a9f4); }
    .artist-trigram { font-family: monospace; font-weight: 600; text-transform: uppercase; width: 4em; }
    .family { border: 1px solid var(--divider-color, #ccc); border-radius: 8px; padding: 8px; margin: 8px 0; display: grid; gap: 6px; }
    fieldset.genres { display: flex; flex-wrap: wrap; gap: 4px 14px; border: 1px solid var(--divider-color, #ccc); border-radius: 8px; }
    label.inline { display: flex; align-items: center; gap: 6px; }
    .error { color: var(--error-color, #b00020); }
    .message { color: var(--success-color, #2e7d32); }
    .pager { display: flex; gap: 8px; margin-top: 16px; }
    .figures { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 16px; margin: 0 0 24px; }
    .figure { border-bottom: 1px solid var(--divider-color, #ddd); padding: 0 0 10px; }
    .figure dd { margin: 0; font-size: 1.8em; font-weight: 600; line-height: 1.2; }
    .figure dt { color: var(--secondary-text-color); font-size: 0.9em; }
    .tops { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px 32px; }
    .tops h3 { margin: 0 0 6px; font-size: 1em; }
    .tops ol { margin: 0; padding-left: 1.4em; }
    .tops li { padding: 2px 0; overflow-wrap: anywhere; }
    video { max-width: 100%; border-radius: 8px; }
  `;
}
