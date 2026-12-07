import { LitElement, css, html, nothing } from "lit";
import {
  Api,
  type FamiliesOverview,
  type Family,
  MEDIA_GRADES,
  SHELVING_MODES,
  SLEEVE_GRADES,
  type Hass,
  type Play,
  type PickFilters,
  type Scope,
  type SearchResult,
  type ShelvingResult,
  type Stats,
  type VRecord,
} from "./api";
import { translator, type Key } from "./i18n";
import { canScanLive, decodePhoto, startLiveScan } from "./scanner";

type Tab = "collection" | "pick" | "shelving" | "stats" | "add";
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
    _genre: { state: true },
    _style: { state: true },
    _year: { state: true },
    _selected: { state: true },
    _plays: { state: true },
    _picked: { state: true },
    _pickFilters: { state: true },
    _lastRediscovery: { state: true },
    _shelving: { state: true },
    _allTogether: { state: true },
    _families: { state: true },
    _choices: { state: true },
    _editing: { state: true },
    _showRayons: { state: true },
    _draft: { state: true },
    _stats: { state: true },
    _results: { state: true },
    _chosen: { state: true },
    _search: { state: true },
    _scanning: { state: true },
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
  declare _genre: string;
  declare _style: string;
  declare _year: string;
  declare _selected: VRecord | null;
  declare _plays: Play[];
  declare _picked: VRecord | null;
  declare _pickFilters: PickFilters;
  declare _lastRediscovery: boolean;
  declare _shelving: ShelvingResult | null;
  declare _allTogether: boolean;
  declare _families: FamiliesOverview | null;
  declare _choices: Family[];
  declare _editing: boolean;
  declare _showRayons: boolean;
  declare _draft: Family[];
  declare _stats: Stats | null;
  declare _results: SearchResult[];
  declare _chosen: SearchResult | null;
  declare _search: { query: string; barcode: string; catno: string };
  declare _scanning: boolean;
  declare _message: string;
  declare _error: string;

  private _api?: Api;
  private _stopScan?: () => void;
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
    this._genre = "";
    this._style = "";
    this._year = "";
    this._selected = null;
    this._plays = [];
    this._picked = null;
    this._pickFilters = {};
    this._lastRediscovery = false;
    this._shelving = null;
    this._allTogether = false;
    this._families = null;
    this._choices = [];
    this._editing = false;
    this._showRayons = false;
    this._draft = [];
    this._stats = null;
    this._results = [];
    this._chosen = null;
    this._search = { query: "", barcode: "", catno: "" };
    this._scanning = false;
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
    this._stopScan?.();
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
      await this._loadRecords();
    });
  }

  private async _loadRecords() {
    if (!this._scope) return;
    const result = await this.api.records({
      scope: this._scope,
      query: this._query || undefined,
      genre: this._genre || undefined,
      style: this._style || undefined,
      year: this._year ? Number(this._year) : undefined,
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
    this._dropSheet();
    await this._run(() => this._refreshCurrentTab());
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
      this._picked = await this.api.pick(this._scope, this._pickFilters, rediscovery);
    });
  }

  private _accountName(accountId: string): string {
    for (const scope of this._scopes) {
      const found = scope.accounts.find((a) => a.account_id === accountId);
      if (found) return found.username;
    }
    return accountId;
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

  private async _runSearch() {
    await this._run(async () => {
      this._results = await this.api.search(this._scope, {
        ...(this._search.query && { query: this._search.query }),
        ...(this._search.barcode && { barcode: this._search.barcode }),
        ...(this._search.catno && { catno: this._search.catno }),
      });
      this._chosen = null;
      this._message = this._results.length ? "" : this.t("noResults");
    });
  }

  private async _addChosen(event: Event) {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement);
    const data: Record<string, unknown> = {
      scope: this._scope,
      release_id: this._chosen!.release_id,
    };
    for (const name of ["media_condition", "sleeve_condition", "notes", "config_entry_id"]) {
      const value = form.get(name);
      if (typeof value === "string" && value !== "") data[name] = value;
    }
    await this._run(async () => {
      await this.api.add(data);
      this._message = this.t("added");
      this._chosen = null;
      this._results = [];
    });
  }

  private async _scanLive() {
    this._scanning = true;
    await this.updateComplete;
    const video = this.renderRoot.querySelector("video") as HTMLVideoElement | null;
    if (!video) return;
    await this._run(async () => {
      this._stopScan = await startLiveScan(video, (code) => void this._scanned(code));
    });
  }

  private async _scanned(code: string) {
    this._stopScan?.();
    this._stopScan = undefined;
    this._scanning = false;
    this._search = { ...this._search, barcode: code };
    await this._runSearch();
  }

  private async _photo(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const code = await decodePhoto(file);
    if (code) await this._scanned(code);
    else this._message = this.t("scanFailed");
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
          ${this.admin ? this._tabButton("add", "tabAdd") : nothing}
        </nav>
        ${this._error ? html`<p class="error">${this._error}</p>` : nothing}
        ${this._message ? html`<p class="message">${this._message}</p>` : nothing}
        ${this._tab === "collection" ? this._renderCollection() : nothing}
        ${this._tab === "pick" ? this._renderPick() : nothing}
        ${this._tab === "shelving" ? this._renderShelving() : nothing}
        ${this._tab === "stats" ? this._renderStats() : nothing}
        ${this._tab === "add" && this.admin ? this._renderAdd() : nothing}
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
        <input
          id="search"
          placeholder=${t("search")}
          .value=${this._query}
          @input=${(e: Event) => {
            this._query = (e.target as HTMLInputElement).value;
            this._offset = 0;
            void this._run(() => this._loadRecords());
          }}
        />
        <input
          id="genre"
          placeholder=${t("genre")}
          .value=${this._genre}
          @change=${(e: Event) => {
            this._genre = (e.target as HTMLInputElement).value;
            this._offset = 0;
            void this._run(() => this._loadRecords());
          }}
        />
        <input
          id="style"
          placeholder=${t("style")}
          .value=${this._style}
          @change=${(e: Event) => {
            this._style = (e.target as HTMLInputElement).value;
            this._offset = 0;
            void this._run(() => this._loadRecords());
          }}
        />
        <input
          id="year"
          type="number"
          placeholder=${t("year")}
          .value=${this._year}
          @change=${(e: Event) => {
            this._year = (e.target as HTMLInputElement).value;
            this._offset = 0;
            void this._run(() => this._loadRecords());
          }}
        />
      </div>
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
          ${r.shelf
            ? html`<p>${this._field("shelfPosition")} ${r.shelf.section} (${r.shelf.rank}/${r.shelf.of})</p>`
            : nothing}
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

  private async _deletePlay(id: string, key: string) {
    await this._run(async () => {
      await this.api.deletePlay(id);
      await this._openRecord(key);
    });
  }

  private _renderPick() {
    const t = this.t;
    const set = (name: keyof PickFilters, numeric = false) => (e: Event) => {
      const value = (e.target as HTMLInputElement).value;
      const next = { ...this._pickFilters } as Record<string, unknown>;
      if (value === "") delete next[name];
      else next[name] = numeric ? Number(value) : value;
      this._pickFilters = next as PickFilters;
    };
    const picked = this._picked;
    return html`
      <div class="filters">
        <input id="pick-genre" placeholder=${t("genre")} @change=${set("genre")} />
        <input id="pick-style" placeholder=${t("style")} @change=${set("style")} />
        <input id="pick-decade" placeholder=${t("decade")} @change=${set("decade", true)} />
        <input id="pick-days" placeholder=${t("notPlayedDays")} @change=${set("not_played_days", true)} />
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
              ${picked.shelf
                ? html`<p>${this._field("shelfPosition")} ${picked.shelf.section} (${picked.shelf.rank}/${picked.shelf.of})</p>`
                : nothing}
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
      ${(this._shelving?.sections ?? []).map(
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
                ${r.title} — ${r.artist}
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

  private _renderAdd() {
    const t = this.t;
    const scope = this._scopes.find((s) => s.key === this._scope);
    const bind = (name: "query" | "barcode" | "catno") => (e: Event) => {
      this._search = { ...this._search, [name]: (e.target as HTMLInputElement).value };
    };
    return html`
      <div class="filters">
        <input id="add-query" placeholder=${t("titleQuery")} .value=${this._search.query} @input=${bind("query")} />
        <input id="add-barcode" placeholder=${t("barcode")} .value=${this._search.barcode} @input=${bind("barcode")} />
        <input id="add-catno" placeholder=${t("catno")} .value=${this._search.catno} @input=${bind("catno")} />
        <button id="add-search" @click=${() => this._runSearch()}>${t("searchBtn")}</button>
      </div>
      <div class="actions">
        ${canScanLive()
          ? html`<button id="scan" @click=${() => this._scanLive()}>${t("scan")}</button>`
          : nothing}
        <label class="photo">${t("takePhoto")}
          <input id="photo" type="file" accept="image/*" capture="environment" @change=${this._photo} />
        </label>
      </div>
      ${this._scanning ? html`<p>${t("scanning")}</p><video playsinline muted></video>` : nothing}
      <ul class="records">
        ${this._results.map(
          (r) => html`<li class="result-row" @click=${() => (this._chosen = r)}>
            ${r.thumb_url ? html`<img src=${r.thumb_url} alt="" />` : html`<div class="thumb"></div>`}
            <div class="meta">
              <strong>${r.title}</strong>
              <span>${r.artist} · ${r.year ?? t("none")} · ${r.labels.join(", ")} ${r.catno}</span>
            </div>
          </li>`,
        )}
      </ul>
      ${this._chosen
        ? html`<form id="add-form" @submit=${this._addChosen}>
            <h3>${this._chosen.title} — ${this._chosen.artist}</h3>
            ${scope && scope.accounts.length > 1
              ? html`<label>${t("account")}
                  <select name="config_entry_id">
                    ${scope.accounts.map((a) => html`<option value=${a.entry_id}>${a.username}</option>`)}
                  </select>
                </label>`
              : nothing}
            <label>${t("mediaCondition")}<select name="media_condition">${this._gradeOptions(MEDIA_GRADES, null)}</select></label>
            <label>${t("sleeveCondition")}<select name="sleeve_condition">${this._gradeOptions(SLEEVE_GRADES, null)}</select></label>
            <label>${t("notes")}<textarea name="notes"></textarea></label>
            <button type="submit">${t("addBtn")}</button>
          </form>`
        : nothing}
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
    ul.records { list-style: none; padding: 0; margin: 0; }
    li.shelf-record { cursor: pointer; }
    li.shelf-record:hover, li.shelf-record:focus { background: var(--secondary-background-color, #eee); }
    li.record-row, li.result-row { display: flex; gap: 12px; align-items: center; padding: 8px; border-bottom: 1px solid var(--divider-color, #ddd); cursor: pointer; }
    li img, .thumb { width: 48px; height: 48px; object-fit: cover; border-radius: 4px; background: var(--secondary-background-color, #eee); flex: none; }
    .meta { display: flex; flex-direction: column; flex: 1; min-width: 0; }
    .meta span { color: var(--secondary-text-color); font-size: 0.9em; }
    .chip { background: var(--secondary-background-color, #eee); border-radius: 12px; padding: 2px 10px; }
    .detail { display: flex; gap: 16px; flex-wrap: wrap; margin: 12px 0; }
    img.cover { width: 240px; max-width: 100%; border-radius: 8px; }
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
