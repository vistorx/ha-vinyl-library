export interface Hass {
  language: string;
  user?: { is_admin: boolean };
  callWS<T = unknown>(message: Record<string, unknown>): Promise<T>;
}

export interface Scope {
  key: string;
  name: string;
  is_group: boolean;
  accounts: { entry_id: string; account_id: string; username: string }[];
  shelving_mode: string;
  rediscovery_share: number;
}

export interface VRecord {
  key: string;
  title: string;
  artist: string;
  year: number;
  labels: string[];
  genres: string[];
  styles: string[];
  media_condition: string | null;
  sleeve_condition: string | null;
  notes: string;
  cover_url: string | null;
  thumb_url: string | null;
  owner: string;
  play_count: number;
  last_played: string | null;
  formats?: string[];
  shelf?: { section: string; rank: number; of: number; format?: string }; // format: only with several
  family_override?: string | null;
  trigram?: string;
  sort_name?: string;
  sort_key?: string | null;
  sort_overridden?: boolean;
}

export interface SortArtist {
  key: string;
  artist: string;
  name: string;
  trigram: string;
  overridden: boolean;
  records: number;
}

export interface Family {
  id: string;
  name: string;
  names: Record<string, string>;
  styles: string[];
  genres: string[];
  enabled: boolean;
  priority: number;
  count?: number;
  optional?: boolean;
}

export interface FamiliesOverview {
  preset: string;
  toggles: Record<string, boolean>;
  discogs_genres: string[];
  families: Family[];
  unclassified: { style: string; count: number }[];
  presets: { id: string; names: Record<string, string> }[];
  records: number;
}

export interface Play {
  id: string;
  record_key: string;
  played_at: string;
}

export interface ShelvingResult {
  mode: string;
  total: number;
  sections: {
    label: string;
    format?: string | null; // set when the collection holds several formats
    group: string;
    count: number;
    first_rank: number;
    last_rank: number;
    span?: string | null;
    records: {
      key: string;
      account_id: string;
      title: string;
      artist: string;
      trigram?: string;
      rank: number;
      of: number;
    }[];
  }[];
}

export interface Stats {
  records: number;
  never_played_share: number;
  plays_week: number;
  plays_month: number;
  plays_year: number;
  plays_total: number;
  top_records: { name: string; plays: number }[];
  top_artists: { name: string; plays: number }[];
  top_genres: { name: string; plays: number }[];
}

/** What the collection and the pick are narrowed by; any ticked value of one filter matches. */
export interface Filters {
  genres?: string[];
  styles?: string[];
  owners?: string[]; // Discogs account ids
  decades?: number[]; // 1970 for the 1970s, 0 for no year
  formats?: string[]; // Discogs format names: Vinyl, CD, Cassette...
}

export interface PickFilters extends Filters {
  not_played_days?: number;
}

export interface Facet {
  value: string;
  count: number;
}

/** The choices that exist in a collection, with how many records each holds. */
export interface Facets {
  genres: Facet[];
  styles: Facet[];
  owners: (Facet & { label: string })[];
  decades: { value: number; count: number }[];
  formats?: Facet[]; // absent from servers older than 0.9
}

export const MEDIA_GRADES = [
  "Mint (M)",
  "Near Mint (NM or M-)",
  "Very Good Plus (VG+)",
  "Very Good (VG)",
  "Good Plus (G+)",
  "Good (G)",
  "Fair (F)",
  "Poor (P)",
];
export const SLEEVE_GRADES = ["Generic", "No Cover", ...MEDIA_GRADES];
export const SHELVING_MODES = ["artist", "genre", "style", "year"];

/** Typed wrappers over the integration's WebSocket commands. */
export class Api {
  constructor(private hass: Hass) {}

  private call<T>(type: string, data: Record<string, unknown> = {}): Promise<T> {
    return this.hass.callWS<T>({ type: `vinyl_library/${type}`, ...data });
  }

  scopes = () => this.call<Scope[]>("scopes");
  sync = () => this.call<{ added: number; removed: number; failed: string[] }>("sync");
  records = (data: Record<string, unknown>) =>
    this.call<{ total: number; records: VRecord[] }>("records", data);
  facets = (scope: string) => this.call<Facets>("facets", { scope });
  record = (key: string) => this.call<VRecord>("record", { key });
  plays = (record: string) => this.call<Play[]>("plays", { record });
  pick = (scope: string, filters: PickFilters, rediscovery: boolean) =>
    this.call<VRecord>("pick", { scope, rediscovery, ...filters });
  logPlay = (record: string, timestamp?: string) =>
    this.call("log_play", { record, ...(timestamp && { timestamp }) });
  deletePlay = (play_id: string) => this.call("delete_play", { play_id });
  stats = (scope: string) => this.call<Stats>("stats", { scope });
  shelving = (scope: string, mode?: string) =>
    this.call<ShelvingResult>("shelving", { scope, ...(mode && { mode }) });
  setRayon = (rayon: string, enabled: boolean) =>
    this.call<FamiliesOverview>("set_rayon", { rayon, enabled });
  families = () => this.call<FamiliesOverview>("families");
  applyPreset = (preset: string) => this.call<FamiliesOverview>("apply_preset", { preset });
  setFamilies = (families: Family[]) => this.call<FamiliesOverview>("set_families", { families });
  setFamilyOverride = (record: string, family: string | null) =>
    this.call("set_family_override", { record, family });
  sortArtists = () => this.call<{ artists: SortArtist[] }>("sort_artists");
  setSortOverride = (key: string, name: string | null, trigram: string | null) =>
    this.call("set_sort_override", { key, name, trigram });
  setSetting = (scope: string, name: string, value: string | number) =>
    this.call("set_setting", { scope, name, value });
  updateRecord = (record: string, fields: Record<string, string>) =>
    this.call("update_record", { record, ...fields });
  remove = (record: string) => this.call("remove_record", { record, confirm: true });
}
