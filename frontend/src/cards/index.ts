import { CardEditor } from "./editor";
import { RandomCard, RediscoveryCard } from "./daily-card";
import { loadLanguage, translator } from "./i18n";

function define(tag: string, element: CustomElementConstructor) {
  if (!customElements.get(tag)) customElements.define(tag, element);
}

define("vinyl-library-random-card", RandomCard);
define("vinyl-library-rediscovery-card", RediscoveryCard);
define("vinyl-library-card-editor", CardEditor);

// The card picker of Home Assistant lists what is announced here: English at once, then the language
// of the browser as soon as its file has arrived.
const announced = (window as unknown as { customCards?: unknown[] });
announced.customCards = announced.customCards ?? [];
const cards = [
  ["vinyl-library-random-card", "nameRandom", "descRandom"],
  ["vinyl-library-rediscovery-card", "nameRediscovery", "descRediscovery"],
] as const;
const announce = () => {
  const t = translator(typeof navigator === "undefined" ? "en" : navigator.language);
  for (const [type, name, description] of cards) {
    const known = (announced.customCards as { type: string; name?: string; description?: string }[]).find(
      (c) => c.type === type,
    );
    if (known) Object.assign(known, { name: t(name), description: t(description) });
    else announced.customCards!.push({ type, name: t(name), description: t(description), preview: false });
  }
};
announce();
if (typeof navigator !== "undefined") void loadLanguage(navigator.language).then((arrived) => arrived && announce());
