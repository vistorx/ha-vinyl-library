import { css, html, nothing, type TemplateResult } from "lit";
import type { VRecord } from "./api";
import { ago } from "./cards/i18n";

/** The words the record card needs, in the language of whoever shows it. */
export interface PickCardText {
  openDetails: string;
  lastPlayed: string;
  neverPlayed: string;
  none: string;
  genreNonMusic: string;
}

/** Where a record goes: its category, its place in it and the trigram it is filed under. */
export function placeLine(record: VRecord, nonMusic = "Non-Music"): TemplateResult | typeof nothing {
  const shelf = record.shelf;
  if (!shelf) return nothing;
  const section = shelf.section === "Non-Music" ? nonMusic : shelf.section;
  return html`<strong>${section}</strong> · ${shelf.rank} / ${shelf.of}${record.trigram
    ? html` · <span class="trigram">${record.trigram}</span>`
    : nothing}`;
}

/**
 * What a record says about itself, in one order, wherever it is shown (card, pop-in, Pick tab, list):
 * artist and year, kinds, place and trigram, last play. The title goes above, in the shape of the view.
 */
export function renderRecordLines(record: VRecord, language: string, text: PickCardText): TemplateResult {
  const genreName = (g: string) => (g === "Non-Music" ? text.genreNonMusic : g);
  return html`<div class="record-lines">
    <p>${record.artist} · ${record.year || text.none}</p>
    <p class="muted">${[...record.genres.map(genreName), ...record.styles].join(" · ")}</p>
    ${record.shelf ? html`<p class="place">${placeLine(record, text.genreNonMusic)}</p>` : nothing}
    <p
      class="last-played muted"
      title=${record.last_played ? new Date(record.last_played).toLocaleDateString(language, { dateStyle: "long" }) : ""}
    >
      ${record.last_played ? html`${text.lastPlayed} ${ago(record.last_played, language)}` : text.neverPlayed}
    </p>
  </div>`;
}

/**
 * A record to play, the same on a dashboard card and in the Pick tab: the cover (a click opens the
 * detail), then the title and the lines of every view, then the owner.
 */
export function renderPickCard(o: {
  record: VRecord;
  played: boolean;
  language: string;
  text: PickCardText;
  onOpen: () => void;
}): TemplateResult {
  const { record, text } = o;
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    o.onOpen();
  };
  return html`<div class="body">
    <div
      class="cover-frame ${o.played ? "played" : ""}"
      role="button"
      tabindex="0"
      aria-label=${text.openDetails}
      @click=${o.onOpen}
      @keydown=${onKey}
    >
      ${record.cover_url
        ? html`<img class="cover" src=${record.cover_url} alt="" />`
        : html`<div class="cover-empty"></div>`}
    </div>
    <div class="info">
      <h2 class="open" @click=${o.onOpen}>${record.title}</h2>
      ${renderRecordLines(record, o.language, text)}
      <p class="muted owner">${record.owner}</p>
    </div>
  </div>`;
}

export const pickCardStyles = css`
  .body { display: flex; gap: 16px; align-items: flex-start; }
  .cover-frame { flex: 0 0 38%; max-width: 220px; aspect-ratio: 1; border-radius: 10px; border: 4px solid transparent; box-sizing: border-box; overflow: hidden; background: var(--secondary-background-color, #eee); transition: border-color 0.3s; cursor: pointer; }
  .cover-frame.played { border-color: var(--success-color, #43a047); }
  .cover-frame:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  img.cover, .cover-empty { display: block; width: 100%; height: 100%; object-fit: cover; }
  .info { min-width: 0; flex: 1; }
  .info h2 { margin: 0 0 4px; font-size: 1.25em; font-weight: 500; overflow-wrap: anywhere; }
  .info h2.open { cursor: pointer; }
  .info p, .record-lines p { margin: 2px 0; overflow-wrap: anywhere; }
  .muted { color: var(--secondary-text-color); font-size: 0.9em; }
  .place { margin-top: 8px; padding: 4px 10px; display: inline-block; border-radius: 999px; background: var(--secondary-background-color, #eee); }
  .trigram { font-family: monospace; font-weight: 600; letter-spacing: 0.05em; }
  @media (max-width: 420px) { .body { flex-direction: column; } .cover-frame { flex-basis: auto; width: 70%; max-width: none; align-self: center; } }
`;
