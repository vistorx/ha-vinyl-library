import { VinylLibraryPanel } from "./panel";

if (!customElements.get("vinyl-library-panel")) {
  customElements.define("vinyl-library-panel", VinylLibraryPanel);
}
