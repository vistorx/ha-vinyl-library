"""The repository's face: icons Home Assistant and the Marketplace pick up, README banner, sponsor link."""

import json
import re
import struct
from pathlib import Path

import pytest

ROOT = Path(__file__).parent.parent
BRAND = ROOT / "custom_components" / "vinyl_library" / "brand"
SPONSOR = "https://github.com/sponsors/vistorx"


def _png_size_and_alpha(path: Path) -> tuple[int, int, bool]:
    data = path.read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", f"{path.name} is not a PNG"
    width, height, _depth, colour_type = struct.unpack(">IIBB", data[16:26])
    return width, height, colour_type in (4, 6)  # grey+alpha or RGBA


@pytest.mark.parametrize(
    ("name", "size"),
    [("icon.png", (256, 256)), ("icon@2x.png", (512, 512))],
)
def test_the_integration_icon_is_a_transparent_square_in_both_densities(name, size) -> None:
    width, height, has_alpha = _png_size_and_alpha(BRAND / name)

    assert (width, height) == size
    assert has_alpha


@pytest.mark.parametrize("name", ["logo.png", "logo@2x.png"])
def test_the_logo_is_wide_and_transparent(name) -> None:
    width, height, has_alpha = _png_size_and_alpha(BRAND / name)

    assert width > 3 * height
    assert has_alpha


def test_the_2x_images_are_twice_the_size_of_the_1x() -> None:
    for stem in ("icon", "logo"):
        one = _png_size_and_alpha(BRAND / f"{stem}.png")
        two = _png_size_and_alpha(BRAND / f"{stem}@2x.png")
        assert two[:2] == (one[0] * 2, one[1] * 2)


def test_the_sources_of_the_images_are_kept() -> None:
    for name in ("logo.svg", "logo-wide.svg", "banner.svg"):
        text = (ROOT / "docs" / "brand" / name).read_text()
        assert text.lstrip().startswith("<svg")


def test_the_readme_opens_with_the_banner_and_offers_the_sponsor_button() -> None:
    readme = (ROOT / "README.md").read_text()
    banner = ROOT / "docs" / "brand" / "banner.png"

    assert banner.exists()
    head = readme[: readme.index("## ")]
    assert "docs/brand/banner.png" in head
    assert SPONSOR in head
    assert readme.count(SPONSOR) >= 2  # at the top, and again where people finish reading


def test_every_image_and_link_to_a_file_in_the_readme_exists() -> None:
    import re

    readme = (ROOT / "README.md").read_text()
    for target in re.findall(r"\]\((?!https?:|#|mailto:)([^)\s]+)\)", readme) + re.findall(
        r'src="(?!https?:)([^"]+)"', readme
    ):
        assert (ROOT / target.split("#")[0]).exists(), target


def test_github_shows_its_sponsor_button() -> None:
    funding = (ROOT / ".github" / "FUNDING.yml").read_text()

    assert "github: vistorx" in funding


def test_the_sponsor_button_is_the_same_image_as_on_the_other_project() -> None:
    readme = (ROOT / "README.md").read_text()
    button = (ROOT / "docs" / "brand" / "sponsor.svg").read_text()

    assert "Support the project" in button
    assert (
        readme.count('src="docs/brand/sponsor.svg"') == 2
    )  # at the top and in the Support section
    assert "for-the-badge" not in readme
    assert "badge/Sponsor" not in readme


def test_what_hacs_and_the_marketplace_read_is_complete_and_consistent() -> None:
    import json

    hacs = json.loads((ROOT / "hacs.json").read_text())
    manifest = json.loads((BRAND.parent / "manifest.json").read_text())

    assert hacs["name"] == manifest["name"]
    assert hacs["render_readme"] is True
    assert hacs["hide_default_branch"] is True  # people install releases, not the tip of main
    assert manifest["documentation"].startswith("https://github.com/vistorx/ha-vinyl-library")
    assert manifest["issue_tracker"].endswith("/issues")
    assert manifest["codeowners"] == ["@vistorx"]


def test_every_screenshot_is_shown_in_the_readme_and_says_it_is_example_data() -> None:
    readme = (ROOT / "README.md").read_text()
    shots = sorted((ROOT / "docs" / "screenshots").glob("*.png"))

    assert len(shots) >= 5
    for shot in shots:
        assert f"docs/screenshots/{shot.name}" in readme, shot.name
    assert "example data" in readme.lower()


def _installation_section() -> str:
    readme = (ROOT / "README.md").read_text()
    start = readme.index("## Installation")
    return readme[start : readme.index("\n## ", start + 1)]


def test_installation_opens_with_the_one_click_marketplace_and_setup_buttons() -> None:
    section = _installation_section()
    # the links My Home Assistant generates, not the old hacs_repository redirect (#23)
    marketplace = (
        "https://my.home-assistant.io/redirect/marketplace_repository/"
        "?owner=vistorx&repository=ha-vinyl-library&category=integration"
    )
    setup = "https://my.home-assistant.io/redirect/config_flow_start/?domain=vinyl_library"
    assert marketplace in section
    assert setup in section
    assert "https://my.home-assistant.io/badges/marketplace_repository.svg" in section
    assert "https://my.home-assistant.io/badges/config_flow_start.svg" in section
    assert "hacs_repository" not in (ROOT / "README.md").read_text()
    # buttons come first, the manual steps stay below them
    assert section.index(marketplace) < section.index(setup) < section.index("custom repository")
    # the account note the Marketplace asks for while the repository is not in the official catalog
    assert "Settings > Devices & services > Marketplace" in section


def test_the_readme_calls_it_the_marketplace_where_the_interface_does() -> None:
    readme = (ROOT / "README.md").read_text()
    assert "### With HACS" not in readme
    assert "HACS-custom" not in readme
    assert "badge/Marketplace-custom%20repository" in readme


def test_the_docs_agree_on_who_reads_the_issues_and_how_the_buttons_are_called() -> None:
    # the maintainer handles the issues: AGENTS.md must not send agents to them
    agents = (ROOT / "AGENTS.md").read_text()
    assert "via the `gh` CLI" not in agents
    assert "handled by the maintainer" in agents
    # the README words the button as the panel and the cards do
    readme = (ROOT / "README.md").read_text()
    assert "**Mark as played**" in readme
    assert 'one tap on "Was played"' not in readme


def test_the_install_button_is_seen_before_anything_else_is_explained() -> None:
    readme = (ROOT / "README.md").read_text()
    button = "https://my.home-assistant.io/redirect/marketplace_repository/"
    assert button in readme[: readme.index("## What you get")]
    # right after the introduction: no screenshot, table or feature list before it
    assert readme.index(button) < readme.index("| Tab |")
    # and it says what the button needs, and where the whole procedure is
    top = readme[: readme.index("## What you get")]
    assert "Settings > Devices & services > Marketplace" in top
    assert "(#installation)" in top


SHELVING_DOC = ROOT / "docs" / "shelving.md"


def test_the_shelving_settings_have_a_page_the_readme_links_to() -> None:
    assert SHELVING_DOC.is_file()
    section = (ROOT / "README.md").read_text()
    section = section[section.index("## Shelving") : section.index("## Dashboard cards")]
    assert "(docs/shelving.md)" in section


def test_every_link_of_the_shelving_page_leads_somewhere() -> None:
    import re

    text = SHELVING_DOC.read_text()
    for target in re.findall(r"\]\(([^)#]+)(?:#[^)]*)?\)", text):
        assert (SHELVING_DOC.parent / target).resolve().exists(), target
    anchors = {
        re.sub(r"[^a-z0-9 -]", "", h.lower()).strip().replace(" ", "-")
        for h in re.findall(r"^#{2,3} (.+)$", text, flags=re.M)
    }
    for anchor in re.findall(r"\]\(#([^)]+)\)", text):
        assert anchor in anchors, anchor


def test_the_shelving_page_quotes_the_shelves_and_limits_of_the_code() -> None:
    from custom_components.vinyl_library import families, shelving

    text = SHELVING_DOC.read_text()
    # every optional shelf: its id, both names, its priority
    assert len(families._RAYONS) == 19 and "Nineteen shelves" in text
    from custom_components.vinyl_library import names

    for home, id_, priority, styles in families._RAYONS:
        en, fr = names.NAMES["en"].shelves[id_], names.NAMES["fr"].shelves[id_]
        row = next(line for line in text.splitlines() if f"| `{id_}` |" in line)
        assert en in row and fr in row and f"| {priority} |" in row and home in row
        assert all(style in row for style in styles), id_
    # the limits of the editor
    assert f"at most **{families.MAX_FAMILIES} shelves**" in text
    assert f"at most {families.MAX_NAME} characters" in text
    assert f"(at most {families.MAX_GENRES})" in text
    assert f"(at most {families.MAX_STYLES}, " in text
    # how a big genre is cut
    assert f"**{round(shelving.SPLIT_SHARE * 100)} %**" in text
    assert f"at least {shelving.MIN_SECTION_SIZE} records" in text
    assert f"more than {shelving.MAX_SECTIONS_PER_GENRE} sections" in text
    # the four modes, the preset, the rule of the trigram
    for mode in shelving.MODES:
        assert f"`{mode}`" in text or f"**{mode.title()}**" in text, mode
    assert f"`preset: {families.GENRE_GROUPS}`" in text


def test_the_shelving_page_lists_the_commands_and_files_that_exist() -> None:
    import re

    text = SHELVING_DOC.read_text()
    api = (ROOT / "custom_components" / "vinyl_library" / "api.py").read_text()
    commands = re.findall(
        r"^\| `([a-z_]+)`\*? ?\(?", text.split("WebSocket commands")[1], flags=re.M
    )
    assert len(commands) >= 9
    for command in commands:
        assert f'{{DOMAIN}}/{command}"' in api, command
    services = (ROOT / "custom_components" / "vinyl_library" / "services.yaml").read_text()
    assert "\nget_shelving:" in services and "vinyl_library.get_shelving" in text
    library = (ROOT / "custom_components" / "vinyl_library" / "library.py").read_text()
    sortinfo = (ROOT / "custom_components" / "vinyl_library" / "sortinfo.py").read_text()
    for stored in ("settings", "families"):
        assert f'f"{{DOMAIN}}.{stored}"' in library and f"`vinyl_library.{stored}`" in text
    assert 'f"{DOMAIN}.sorting"' in sortinfo and "`vinyl_library.sorting`" in text


# ---- the license: what the Marketplace catalog asks for (#28)

GPL3_SHA256 = "3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986"  # the text published on gnu.org, byte for byte


def _text_files() -> list[Path]:
    skipped = {".git", "node_modules", ".venv", ".pytest_cache", ".ruff_cache", "brand"}
    found = []
    for path in ROOT.rglob("*"):
        if not path.is_file() or skipped & set(path.relative_to(ROOT).parts):
            continue
        if (
            path.suffix in {".md", ".yml", ".yaml", ".json", ".py", ".txt", ".toml"}
            or path.name == "LICENSE"
        ):
            found.append(path)
    return found


def test_the_license_is_the_unmodified_gpl_3_text() -> None:
    import hashlib

    # GitHub only recognises (and the catalog only accepts) the license when the text is untouched
    assert hashlib.sha256((ROOT / "LICENSE").read_bytes()).hexdigest() == GPL3_SHA256


def test_the_readme_states_the_license_and_the_old_terms_of_earlier_releases() -> None:
    readme = (ROOT / "README.md").read_text()
    section = readme[readme.index("## License") : readme.index("## Development")]
    assert "GPL-3.0" in section and "(LICENSE)" in section
    assert "commercial" in section.lower() and "same license" in section
    assert "v0.9.2" in section  # what was released before keeps its terms
    assert "Commercial use is not allowed" not in readme


def test_nothing_else_still_claims_the_old_noncommercial_license() -> None:
    # the README names it once, for the earlier releases; the GPL text may use the word itself
    allowed = {"README.md", "test_brand.py", "LICENSE"}
    for path in _text_files():
        if path.name in allowed:
            continue
        text = path.read_text(errors="ignore").lower()
        assert "polyform" not in text and "noncommercial" not in text, path


def test_the_hacs_check_runs_without_ignoring_anything() -> None:
    workflow = (ROOT / ".github" / "workflows" / "validate.yml").read_text()
    assert "ignore:" not in workflow and "license" not in workflow.lower()
    assert "hacs/action" in workflow  # still checked, now in full


def test_the_manifest_lists_its_marketplace_categories() -> None:
    import re

    manifest = json.loads(
        (ROOT / "custom_components" / "vinyl_library" / "manifest.json").read_text()
    )
    categories = manifest["categories"]
    assert 1 <= len(categories) <= 3 and len(set(categories)) == len(categories)
    assert all(re.fullmatch(r"[a-z_]+(\.[a-z_]+)?", value) for value in categories)
    assert categories == ["media_entertainment.music_radio_services"]
    # the keys of a manifest stay sorted after domain and name, as hassfest wants
    keys = list(manifest)
    assert keys[:2] == ["domain", "name"] and keys[2:] == sorted(keys[2:])


# ---- the languages are listed, and the list is true (#5)


def _languages_section() -> str:
    readme = (ROOT / "README.md").read_text()
    start = readme.index("## Languages")
    return readme[start : readme.index("\n## ", start + 1)]


def test_the_readme_lists_every_language_with_its_name_and_code() -> None:
    from custom_components.vinyl_library import names

    section = _languages_section()
    for code, mine in names.NAMES.items():
        row = next((line for line in section.splitlines() if f"| `{code}` |" in line), "")
        assert mine.language in row, code
    # no language in the table that does not exist
    listed = set(re.findall(r"^\| [^|]+ \| `([A-Za-z-]+)` \|", section, flags=re.M))
    assert listed == set(names.LANGUAGES)


def test_the_readme_counts_the_languages_and_is_honest_about_their_review() -> None:
    from custom_components.vinyl_library import names

    readme = (ROOT / "README.md").read_text()
    assert f"**{len(names.LANGUAGES)} languages**" in readme
    section = _languages_section()
    assert "docs/translating.md" in section
    assert "not been reviewed" in section or "not yet reviewed" in section
    # the two the author reads and maintains are not called machine-written
    for code in ("en", "fr"):
        row = next(line for line in section.splitlines() if f"| `{code}` |" in line)
        assert "machine" not in row.lower(), code


def test_the_translating_guide_exists_and_every_link_of_it_resolves() -> None:
    guide = ROOT / "docs" / "translating.md"
    text = guide.read_text()
    for target in re.findall(r"\]\(([^)#]+)(?:#[^)]*)?\)", text):
        assert (guide.parent / target).resolve().exists(), target
    # the files of a language that it names are the ones the tests check
    for needle in (
        "translations/<code>.json",
        "names/<code>.json",
        "panel/<code>.json",
        "cards/<code>.json",
    ):
        assert needle in text
