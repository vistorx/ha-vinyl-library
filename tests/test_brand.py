"""The repository's face: icons Home Assistant and the Marketplace pick up, README banner, sponsor link."""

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
