"""Validate formal JSON schemas, Optical Atlas UI token parity, and SVG visual assets."""

from __future__ import annotations

import json
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_all_json_schemas_and_contracts_are_valid() -> None:
    schema_files = sorted((ROOT / "schemas").glob("*.json"))
    expected = {
        "dropin.schema.json",
        "manifest-catalog.schema.json",
        "optical-atlas.schema.json",
        "triage-carousel-fsm.schema.json",
        "ui-theme-tokens.json",
        "ui-theme-tokens.schema.json",
        "vanguard-contract.schema.json",
    }
    assert expected.issubset({p.name for p in schema_files})
    for path in schema_files:
        payload = json.loads(path.read_text(encoding="utf-8"))
        assert isinstance(payload, dict) and payload, f"Invalid JSON object in {path}"
        if path.name.endswith(".schema.json"):
            assert payload.get("$schema") == "https://json-schema.org/draft/2020-12/schema"

    contract = json.loads((ROOT / "contracts" / "vanguard.contract.json").read_text(encoding="utf-8"))
    for key in (
        "network_isolation",
        "filesystem_scope",
        "bipartite_ontology",
        "storage_and_webgl_performance",
        "future_rag_and_seaweedfs_hooks",
    ):
        assert key in contract["boundaries"]


def test_ui_theme_tokens_match_vanguard_css_stylesheet() -> None:
    tokens = json.loads((ROOT / "schemas" / "ui-theme-tokens.json").read_text(encoding="utf-8"))
    css = (ROOT / "styles" / "vanguard-tactile-tokens.css").read_text(encoding="utf-8")

    assert tokens["default_theme"] == "aurora"
    assert set(tokens["palettes"].keys()) == {"aurora", "abyss", "arctic", "ocean", "violet"}
    for theme_name, palette in tokens["palettes"].items():
        assert f'body[data-theme="{theme_name}"]' in css
        for key in ("bg", "surface", "surface_elevated", "a", "b", "c"):
            assert palette[key].lower() in css.lower(), f"Missing {theme_name}.{key}={palette[key]} in CSS"


def test_svg_cover_and_schema_assets_are_well_formed_xml() -> None:
    assets_dir = ROOT / "docs" / "assets"
    expected_svgs = [
        "cover-banner.svg",
        "architecture-schema.svg",
        "triage-fsm-schema.svg",
        "bipartite-sphere-schema.svg",
        "critical-path-roadmap.svg",
    ]
    for name in expected_svgs:
        svg_path = assets_dir / name
        assert svg_path.is_file(), f"Missing SVG asset: {svg_path}"
        root = ET.fromstring(svg_path.read_text(encoding="utf-8"))
        assert root.tag.endswith("svg")
        assert root.attrib.get("viewBox"), f"SVG missing viewBox: {name}"
