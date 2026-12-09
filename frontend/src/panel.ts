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
import "./multiselect";

type Tab = "collection" | "pick" | "shelving" | "stats";
const PAGE = 50;
const SHEET_MARK = "vinylSheet";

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
    _shelving: { state: true },
    _allTogether: { state: true },
    _families: { state: true },
    _choices: { state: true },
    _editing: { state: true },
    _showRayons: { state: true },
    _showArtists: { state: true },
    _sortArtists: { state: true },
    _draft: { state: true },
    _stats: { state: true },
    _message: { state: true },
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
  declare _shelving: ShelvingResult | null;
  declare _allTogether: boolean;
  declare _families: FamiliesOverview | null;
  declare _choices: Family[];
  declare _editing: boolean;
  declare _showRayons: boolean;
  declare _showArtists: boolean;
  declare _sortArtists: SortArtist[];
  declare _draft: Family[];
  declare _stats: Stats | null;
  declare _message: string;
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
    this._facets = { genres: [], styles: [], owners: [], decades: [] };
    this._notPlayedDays = "";
    this._lastRediscovery = false;
    this._shelving = null;
    this._allTogether = false;
    this._families = null;
    this._choices = [];
    this._editing = false;
    this._showRayons = false;
    this._showArtists = false;
    this._sortArtists = [];
    this._draft = [];
    this._stats = null;
    this._message = "";
    this._error = "";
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

  private _clearFilters = () => this._setFilters({ genres: [], styles: [], owners: [], decades: [] });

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

  /** A label followed by its colon: French puts a non-breaking space before it. */
  private _field(key: Key): string {
    return this.t(key) + (this.hass?.language?.startsWith("fr") ? "\u00a0:" : ":");
  }

  private _familyLabel(f: Family): string {
    return f.names?.[this.hass.language.split("-")[0]] ?? f.name;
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
    if (opening && this._selected) {
      await this.updateComplete;
      for (const [el] of this._savedScroll) el.scrollTop = 0; // the sheet starts at its top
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
      if (this._picked?.key === key) this._picked = await this.api.record(key);
    });
  }

  private async _pick(rediscovery: boolean) {
    this._lastRediscovery = rediscovery;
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

  /** Where a record is kept, or where to put it back: its category and its place in it. */
  private _place(shelf: VRecord["shelf"], trigram?: string) {
    if (!shelf) return nothing;
    return html`<span class="place" title=${this.t("shelfPosition")}
      ><strong>${this._genreName(shelf.section)}</strong> · ${shelf.rank} / ${shelf.of}${trigram
        ? html` · <span class="trigram">${trigram}</span>`
        : nothing}</span
    >`;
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

  private async _setMode(event: Event) {
    const mode = (event.target as HTMLSelectElement).value;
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

  private _renderCollection() {
    const t = this.t;
    if (this._selected) return this._renderDetail(this._selected);
    return html`
      <div class="filters">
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
      </div>
      ${this._renderFilters()}
      <p class="count">${this._total} ${t("records")}</p>
      ${this._records.length === 0
        ? html`<p>${t("noRecords")}</p>`
        : html`<ul class="records">
            ${this._records.map(
              (r) => html`<li class="record-row" data-key=${r.key} @click=${() => this._openRecord(r.key)}>
                ${r.thumb_url ? html`<img src=${r.thumb_url} alt="" />` : html`<div class="thumb"></div>`}
                <div class="meta">
                  <strong>${r.title}</strong>
                  <span>${r.artist} · ${r.year || t("none")}</span>
                  ${this._place(r.shelf, r.trigram)}
                </div>
                <span class="chip">${r.play_count}</span>
              </li>`,
            )}
          </ul>`}
      <div class="pager">
        <button ?disabled=${this._offset === 0} @click=${() => this._page(-PAGE)}>${t("previous")}</button>
        <button ?disabled=${this._offset + PAGE >= this._total} @click=${() => this._page(PAGE)}>
          ${t("next")}
        </button>
      </div>
    `;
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
    const picker = (name: "genres" | "styles" | "owners", label: Key, options: { value: string; label: string; count: number }[]) => html`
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
    return html`
      <button class="back" @click=${() => this._closeRecord()}>← ${t("back")}</button>
      <section class="detail">
        ${r.cover_url ? html`<img class="cover" src=${r.cover_url} alt="" />` : nothing}
        <div>
          <h2>${r.title}</h2>
          <p>${r.artist} · ${r.year || t("none")}</p>
          <p>${[...r.genres.map((g) => this._genreName(g)), ...r.styles].join(" · ")}</p>
          <p>${r.labels.join(", ")}</p>
          <p>${this._field("owner")} ${r.owner}</p>
          ${this._place(r.shelf, r.trigram)}
          <p>
            ${this._field("plays")} ${r.play_count} · ${this._field("lastPlayed")}
            ${r.last_played ? new Date(r.last_played).toLocaleDateString(this.hass.language) : t("never")}
          </p>
          <label>${t("playedAt")}<input id="played-at" type="datetime-local" /></label>
          <button
            id="was-played"
            @click=${() => {
              const value = (this._q("#played-at") as HTMLInputElement | null)?.value;
              void this._wasPlayed(r.key, value ? new Date(value).toISOString() : undefined);
            }}
          >
            ${t("wasPlayed")}
          </button>
        </div>
      </section>
      ${this.admin
        ? html`<form id="edit" @submit=${this._saveRecord}>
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
          </form>`
        : html`<dl>
            <dt>${t("mediaCondition")}</dt><dd>${r.media_condition ?? t("none")}</dd>
            <dt>${t("sleeveCondition")}</dt><dd>${r.sleeve_condition ?? t("none")}</dd>
            <dt>${t("notes")}</dt><dd>${r.notes || t("none")}</dd>
          </dl>`}
      ${this.admin ? this._renderOverride(r) : nothing}
      ${this.admin && r.sort_key ? this._renderSortEditor(r) : nothing}
      <h3>${t("plays")}</h3>
      <ul class="plays">
        ${this._plays.map(
          (p) => html`<li>
            ${new Date(p.played_at).toLocaleString(this.hass.language)}
            <button class="delete-play" @click=${() => this._deletePlay(p.id, r.key)}>${t("deletePlay")}</button>
          </li>`,
        )}
      </ul>
    `;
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
          <small>${a.name !== a.artist ? `→ ${a.name} · ` : ""}${a.records} ${t("artistRecords")}</small>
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
    return html`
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
      <div class="actions">
        <button id="pick" @click=${() => this._pick(false)}>
          ${picked && !this._lastRediscovery ? t("reroll") : t("pick")}
        </button>
        <button id="rediscover" @click=${() => this._pick(true)}>${t("rediscover")}</button>
      </div>
      ${picked
        ? html`<section class="detail picked">
            ${picked.cover_url ? html`<img class="cover" src=${picked.cover_url} alt="" />` : nothing}
            <div>
              <h2>${picked.title}</h2>
              <p>${picked.artist} · ${picked.year || t("none")}</p>
              <p>${this._field("owner")} ${picked.owner}</p>
              ${this._place(picked.shelf, picked.trigram)}
              <button id="picked-was-played" @click=${() => this._wasPlayed(picked.key)}>${t("wasPlayed")}</button>
            </div>
          </section>`
        : nothing}
    `;
  }

  private _renderShelving() {
    if (this._selected) return this._renderDetail(this._selected);
    const t = this.t;
    const scope = this._scopes.find((s) => s.key === this._scope);
    const mode = this._shelving?.mode ?? scope?.shelving_mode ?? "artist";
    const modeLabel = (m: string) => t(`mode${m[0].toUpperCase()}${m.slice(1)}` as Key);
    return html`
      ${this._scopes.length > 1
        ? html`<label class="all">
            <input id="all-accounts" type="checkbox" .checked=${this._allTogether} @change=${this._toggleAll} />
            ${t("allAccounts")}
          </label>`
        : nothing}
      <label class="mode">${t("shelvingMode")}
        <select id="mode" ?disabled=${!this.admin && !this._allTogether} @change=${this._setMode}>
          ${SHELVING_MODES.map((m) => html`<option value=${m} ?selected=${m === mode}>${modeLabel(m)}</option>`)}
        </select>
      </label>
      ${this._renderRayons(mode)}
      ${this.admin ? this._renderFamilies() : nothing}
      <div class="actions">
        <button id="artists-toggle" aria-pressed=${this._showArtists} @click=${this._toggleArtists}>
          ${t("artistsTitle")}
        </button>
      </div>
      ${this._showArtists ? this._renderArtists() : nothing}
      ${this._showArtists ? nothing : (this._shelving?.sections ?? []).map(
        (s) => html`<section class="shelf">
          <h3>
            ${s.label}
            <small>(${s.count} · ${s.first_rank}–${s.last_rank}${s.span && s.count >= 8 ? html` · ${s.span}` : nothing})</small>
          </h3>
          <ol start=${s.first_rank}>
            ${s.records.map(
              (r) => html`<li
                class="shelf-record"
                data-key=${r.key}
                role="button"
                tabindex="0"
                @click=${() => this._openRecord(r.key)}
                @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._openRecord(r.key)}
              >
                <span class="trigram">${r.trigram ?? ""}</span> ${r.title} — ${r.artist}
                ${this._allTogether ? html`<small>(${this._accountName(r.account_id)})</small>` : nothing}
              </li>`,
            )}
          </ol>
        </section>`,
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
                ${this._familyLabel(f)} <small>(${f.count ?? 0} ${t("familyRecords")})</small>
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
            <small>${f.count ?? 0} ${t("familyRecords")}</small>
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
      <h3>${t(title)}</h3>
      <ol>${items.map((i) => html`<li>${i.name} <small>(${i.plays})</small></li>`)}</ol>
    `;
    return html`
      <dl class="figures">
        <dt>${t("statsRecords")}</dt><dd id="stat-records">${s.records}</dd>
        <dt>${t("statsNever")}</dt><dd>${s.never_played_share} %</dd>
        <dt>${t("statsWeek")}</dt><dd>${s.plays_week}</dd>
        <dt>${t("statsMonth")}</dt><dd>${s.plays_month}</dd>
        <dt>${t("statsYear")}</dt><dd>${s.plays_year}</dd>
        <dt>${t("statsTotal")}</dt><dd>${s.plays_total}</dd>
      </dl>
      ${top("topRecords", s.top_records)} ${top("topArtists", s.top_artists)}
      ${top("topGenres", s.top_genres)}
    `;
  }

  static styles = css`
    :host { display: block; padding: 16px; color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, sans-serif); }
    .page { max-width: 960px; margin: 0 auto; }
    header { display: flex; align-items: center; gap: 16px; justify-content: space-between; }
    nav { display: flex; gap: 8px; flex-wrap: wrap; margin: 12px 0; }
    button, select, input, textarea { font: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    button { cursor: pointer; }
    button.tab.active { background: var(--primary-color); color: var(--text-primary-color, #fff); }
    button.danger { color: var(--error-color, #b00020); }
    .filters, .actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
    .filters input { flex: 1 1 160px; }
    .clearable { position: relative; flex: 1 1 160px; display: flex; }
    .clearable input { flex: 1; min-width: 0; padding-right: 34px; }
    button.clear-input { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); padding: 0 8px; border: none; background: none; font-size: 1.3em; line-height: 1.6; color: var(--secondary-text-color); }
    .place { display: inline-block; margin-top: 2px; padding: 2px 10px; border-radius: 999px; background: var(--secondary-background-color, #eee); font-size: 0.9em; }
    li.record-row .meta { min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
    .decades { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
    button.decade-chip { border-radius: 999px; padding: 4px 12px; }
    button.decade-chip.on { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    button.decade-chip small { opacity: 0.7; }
    ul.records { list-style: none; padding: 0; margin: 0; }
    li.shelf-record { cursor: pointer; }
    .trigram { font-family: monospace; font-weight: 600; letter-spacing: 0.05em; }
    .sort-editor { margin: 12px 0; }
    .sort-editor label { display: block; margin: 8px 0; }
    .artist-row { display: flex; gap: 8px; align-items: center; padding: 4px 0; flex-wrap: wrap; }
    .artist-row.corrected .artist-trigram { border-color: var(--primary-color, #03a9f4); }
    .artist-trigram { font-family: monospace; font-weight: 600; text-transform: uppercase; width: 4em; }
    li.shelf-record:hover, li.shelf-record:focus { background: var(--secondary-background-color, #eee); }
    li.record-row, li.result-row { display: flex; gap: 12px; align-items: center; padding: 8px; border-bottom: 1px solid var(--divider-color, #ddd); cursor: pointer; }
    li img, .thumb { width: 48px; height: 48px; object-fit: cover; border-radius: 4px; background: var(--secondary-background-color, #eee); flex: none; }
    .meta { display: flex; flex-direction: column; flex: 1; min-width: 0; }
    .meta span { color: var(--secondary-text-color); font-size: 0.9em; }
    .chip { background: var(--secondary-background-color, #eee); border-radius: 12px; padding: 2px 10px; }
    .detail { display: flex; gap: 16px; flex-wrap: wrap; margin: 12px 0; }
    /* In a flex row an image stretches to the height of its neighbour: keep the cover's own proportions. */
    img.cover { width: 240px; max-width: 100%; height: auto; align-self: flex-start; border-radius: 8px; }
    form { display: grid; gap: 8px; max-width: 480px; }
    label { display: grid; gap: 4px; }
    .family { border: 1px solid var(--divider-color, #ccc); border-radius: 8px; padding: 8px; margin: 8px 0; display: grid; gap: 6px; }
    fieldset.genres { display: flex; flex-wrap: wrap; gap: 4px 14px; border: 1px solid var(--divider-color, #ccc); border-radius: 8px; }
    label.inline { display: flex; align-items: center; gap: 6px; }
    .error { color: var(--error-color, #b00020); }
    .message { color: var(--success-color, #2e7d32); }
    .pager { display: flex; gap: 8px; margin-top: 12px; }
    .figures { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; }
    video { max-width: 100%; border-radius: 8px; }
  `;
}
