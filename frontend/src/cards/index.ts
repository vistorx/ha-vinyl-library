import { CardEditor } from "./editor";
import { RandomCard, RediscoveryCard } from "./daily-card";
import { translator } from "./i18n";

function define(tag: string, element: CustomElementConstructor) {
  if (!customElements.get(tag)) customElements.define(tag, element);
}

define("vinyl-library-random-card", RandomCard);
define("vinyl-library-rediscovery-card", RediscoveryCard);
define("vinyl-library-card-editor", CardEditor);

// The card picker of Home Assistant lists what is announced here.
const t = translator(typeof navigator === "undefined" ? "en" : navigator.language);
const announced = (window as unknown as { customCards?: unknown[] });
announced.customCards = announced.customCards ?? [];
for (const [type, name, description] of [
  ["vinyl-library-random-card", t("nameRandom"), t("descRandom")],
  ["vinyl-library-rediscovery-card", t("nameRediscovery"), t("descRediscovery")],
] as const) {
  if (!(announced.customCards as { type: string }[]).some((c) => c.type === type)) {
    announced.customCards.push({ type, name, description, preview: false });
  }
}
