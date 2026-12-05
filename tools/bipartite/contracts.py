"""Built-in Vanguard v3 boundary contracts and self-contained passive archive operating guide."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

DEFAULT_CONTRACT: dict[str, Any] = {
    "contract_version": "2.0.0",
    "system": "vanguard-passive-archive-manipulator",
    "mode": "passive-archive-hover-organize-detach",
    "description": (
        "Hard operational, security, ontological, Obsidian Properties, storage, and future-scaling "
        "boundary contracts for Vanguard v3 Passive Archive Manipulator."
    ),
    "boundaries": {
        "network_isolation": {
            "id": "BND-NET-01",
            "title": "Sovereign Loopback Network Isolation",
            "policy": "vanguard-sovereign-telemetry-isolation",
            "allowed_bind_hosts": ["127.0.0.1", "::1"],
            "prohibited_bind_hosts": ["0.0.0.0", "", "::", "LAN_IP", "PUBLIC_IP"],
            "html_svg_preview_csp": "sandbox",
            "enforcement": "Hard fail (exit code 2) before socket bind on any non-loopback host.",
        },
        "filesystem_scope": {
            "id": "BND-FS-02",
            "title": "Passive Hover Containment & Zero Tool Pollution",
            "write_root": "TARGET_ARCHIVE_ROOT_ONLY",
            "tool_code_in_archive": "PROHIBITED",
            "managed_directories": [
                "01_Daily/",
                "02_Files/",
                "03_Entities/",
                "03_Sources/",
                "99_Templates/",
                "_catalog/",
                "_quarantine/",
                "_deferred/",
            ],
            "obsidian_ignored_directories": [
                "_blobs/",
                "_catalog/",
                "_quarantine/",
                "_deferred/",
            ],
            "enforcement": (
                "All writes stay strictly inside the hovered --target archive. System roots, protected "
                "obsidian_Main, and the tool's own source tree are blocked. Zero Python tool code is written into archives."
            ),
        },
        "bipartite_ontology": {
            "id": "BND-GRAPH-03",
            "title": "Bipartite 3D Graph Invariant (Dichotomia) & Flat Obsidian Properties",
            "allowed_edges": ["V -> U", "U -> V"],
            "prohibited_edges": ["U -> U", "V -> V"],
            "obsidian_properties": "FLAT_SCALAR_OR_LIST_ONLY",
            "partitions": {
                "U": {
                    "dir": "03_Entities/",
                    "manifest": "03_Entities/Archive Manifest.md",
                    "color": "#DC2626",
                    "frontmatter": "type: entity, graph_partition: U",
                },
                "V_sources": {
                    "dir": "03_Sources/",
                    "color": "#3DFAFF",
                    "frontmatter": "type: source, graph_partition: V",
                },
                "V_daily": {
                    "dir": "01_Daily/",
                    "color": "#FFD46D",
                    "frontmatter": "type: source, graph_partition: V, source_kind: daily",
                },
            },
            "enforcement": "`vanguard verify` fails on any U-U, V-V, or nested YAML frontmatter property; `fix-uu` auto-mediates U-U.",
        },
        "storage_and_webgl_performance": {
            "id": "BND-STORE-04",
            "title": "Post-Swipe Folder Organization, SHA-256 Integrity & 60 FPS WebGL",
            "organized_file_template": "02_Files/<Domain>/<MediaClass>/<filename>",
            "source_stub_template": "03_Sources/<Domain>/<MediaClass>/<stem>.md",
            "optional_blob_mirror": "_blobs/sha256/<aa>/<bb>/<sha256><ext>",
            "seaweedfs_key_template": "blobs/<media_class>/<sha256><ext>",
            "max_source_stub_bytes": 65536,
            "max_inline_text_extract_bytes": 5242880,
            "exif_gps_in_metadata": "STRIPPED",
            "binary_immutability": "BIT_EXACT_SHA256",
            "enforcement": "SHA-256 verification checks organized files in 02_Files/ (and optional _blobs/); stubs > 64 KB warn.",
        },
        "future_rag_and_seaweedfs_hooks": {
            "id": "BND-SCALE-05",
            "title": "Future Optional SeaweedFS & RAG/Ranking Hooks",
            "status": "FUTURE_OPTIONAL_INERT_HOOKS",
            "current_stage": "organized",
            "obsidian_manifest_path": "03_Entities/Archive Manifest.md",
            "obsidian_base_path": "00_Archive_Index.base",
            "catalog_stream_path": "_catalog/manifest.jsonl",
            "session_receipts_path": "_catalog/sessions/",
            "future_features_plan": "docs/FUTURE_FEATURES_PLAN.md",
            "pipeline_hook_schema": {
                "pipeline_stage": ["staged", "organized", "indexed", "ranked"],
                "rag_policy": ["rag_eligible", "metadata_only", "rag_blocked"],
                "rag_status": ["pending", "metadata_only", "blocked", "chunked", "embedded", "failed"],
                "rank_score": "float | null",
                "embedding_model": "string | null",
                "chunk_count": "integer >= 0",
                "seaweedfs_bucket_key": "string",
                "seaweedfs_sync_allowed": "boolean",
            },
            "enforcement": (
                "No live RAG or SeaweedFS services run in v3. Future workers consume _catalog/manifest.jsonl "
                "and 02_Files/ read-only while honoring rag_policy, seaweedfs_sync_allowed, and _quarantine/ isolation."
            ),
        },
    },
}

GUIDE_SECTIONS: dict[str, dict[str, Any]] = {
    "quickstart": {
        "title": "1. Passive Hover & Whole-Dir Staging Workflow",
        "summary": (
            "Hover Vanguard v3 over ANY archive directory on disk without copying tool code into it. "
            "Stage the entire open directory in-place, swipe-triage into organized folders, finalize for "
            "Obsidian 3D bipartite + live daily use, and detach."
        ),
        "commands": [
            "./vanguard hover /path/to/archive --stage   # Hover, stage whole dir, launch 127.0.0.1 HUD",
            "./vanguard stage --target /path/to/archive  # Non-destructively stage whole open directory",
            "./vanguard finalize --target /path/to/archive --prune-empty  # Rebuild manifest + prime Live Daily",
            "./vanguard verify --target /path/to/archive # Verify SHA-256, bipartite edges, flat Obsidian Properties",
        ],
    },
    "folders": {
        "title": "2. Post-Swipe Folder Organization",
        "summary": (
            "Swiping Right (→) moves the staged file into 02_Files/<Domain>/<MediaClass>/<filename> and "
            "writes a <64 KB Obsidian-compliant Partition V stub into 03_Sources/<Domain>/<MediaClass>/<stem>.md. "
            "Swipe Left (←) quarantines into _quarantine/ (excluded from Obsidian & future RAG); Swipe Up (↑) defers; Z undoes."
        ),
        "commands": [
            "./vanguard organize --target /path/to/archive --dry-run  # Preview batch folder routing",
            "./vanguard export --target /path/to/archive --mode quarantine --out ~/PrivateQuarantine",
        ],
    },
    "manifest-daily": {
        "title": "3. Obsidian 3D Bipartite Manifest & Live Daily Readiness",
        "summary": (
            "03_Entities/Archive Manifest.md (Partition U) links strictly U -> V to every organized source stub "
            "and Daily Anchor (zero U -> U edges), paired with 00_Archive_Index.base and flat YAML Properties. "
            "01_Daily/YYYY-MM-DD.md is auto-primed with daily-notes.json (autorun: true) so Obsidian opens ready for a live daily."
        ),
        "commands": [
            "./vanguard finalize --target /path/to/archive",
            "uv run bipartite --target /path/to/archive audit --strict",
            "uv run bipartite --target /path/to/archive stats",
        ],
    },
    "boundaries": {
        "title": "4. Hard Boundary Contracts (BND-NET-01 .. BND-SCALE-05)",
        "summary": (
            "Loopback-only 127.0.0.1/::1 networking, strict target archive write containment with zero tool code "
            "left behind, bipartite U <-> V + flat Obsidian Properties, bit-exact SHA-256 checks on 02_Files/, "
            "and inert future hooks for SeaweedFS and RAG."
        ),
        "commands": [
            "./vanguard contract",
            "./vanguard verify --target /path/to/archive --json",
            "./vanguard doctor --target /path/to/archive",
        ],
    },
    "future-hooks": {
        "title": "5. Future Optional Features: SeaweedFS & RAG/Ranking",
        "summary": (
            "Both SeaweedFS offload and local RAG/ranking are staged as future optional workers (see "
            "docs/FUTURE_FEATURES_PLAN.md). Today v3 stamps inert seaweedfs_bucket_key, seaweedfs_sync_allowed, "
            "rag_policy, rag_status, pipeline_stage, and rank_score hooks without running any live service."
        ),
        "commands": [
            "./vanguard export --target /path/to/archive --mode seaweedfs",
            "./vanguard catalog --target /path/to/archive --json | head -n 40",
        ],
    },
    "optical-atlas": {
        "title": "Optical Atlas Zero-Network Compiler & Obsidian 3D Pack",
        "summary": (
            "Compile any hovered Vanguard archive—or any JSON, Markdown, Obsidian folder, CSV/TSV, plain text, "
            "or custom Python adapter—into a single zero-network standalone .html artifact with uixNinja Tactile Glass "
            "cards, orbiting cyan-purple edge beams, full ribbon bounce pop-outs, live SVG tethers, and a 3D optical globe. "
            "Also deploys the upgraded cyclic-safe Three.js concentric bipartite sphere into any writable Obsidian vault."
        ),
        "commands": [
            "./vanguard atlas /path/to/archive output-atlas.html --theme aurora",
            "./vanguard export --target /path/to/archive --mode optical-atlas",
            "./vanguard atlas ./notes-folder/ notes-atlas.html --theme violet",
            "./vanguard atlas-serve --port 8742",
            "./vanguard apply-obsidian /path/to/vault --dry-run",
        ],
    },
}


def load_contract(vault_root: Path | None = None) -> dict[str, Any]:
    """Load `contracts/vanguard.contract.json` from tool root or target archive if present."""
    candidates: list[Path] = []
    if vault_root is not None:
        candidates.append(vault_root / "contracts" / "vanguard.contract.json")
    candidates.append(Path(__file__).resolve().parents[2] / "contracts" / "vanguard.contract.json")
    for disk_path in candidates:
        if disk_path.exists():
            try:
                loaded = json.loads(disk_path.read_text(encoding="utf-8"))
                if isinstance(loaded, dict) and "boundaries" in loaded:
                    return loaded
            except Exception:
                continue
    return DEFAULT_CONTRACT


def format_contract_text(contract: dict[str, Any]) -> str:
    lines = [
        f"VANGUARD BOUNDARY CONTRACTS (v{contract.get('contract_version', '2.0.0')})",
        f"System: {contract.get('system')} | Mode: {contract.get('mode')}",
        "=" * 78,
    ]
    for key, bnd in contract.get("boundaries", {}).items():
        bid = bnd.get("id", key.upper())
        title = bnd.get("title", key.replace("_", " ").title())
        lines.append(f"\n[{bid}] {title}")
        for k, v in bnd.items():
            if k in {"id", "title"}:
                continue
            if isinstance(v, (dict, list)):
                lines.append(f"  {k}: {json.dumps(v, ensure_ascii=False)}")
            else:
                lines.append(f"  {k}: {v}")
    return "\n".join(lines)


def format_guide_text(topic: str = "all") -> str:
    wanted = (topic or "all").strip().lower()
    if wanted != "all" and wanted not in GUIDE_SECTIONS:
        valid = ", ".join(["all", *GUIDE_SECTIONS.keys()])
        return f"Unknown guide topic {topic!r}. Available topics: {valid}"

    keys = list(GUIDE_SECTIONS.keys()) if wanted == "all" else [wanted]
    lines = [
        "VANGUARD v3 PASSIVE ARCHIVE MANIPULATOR — OPERATING MANUAL",
        "=" * 78,
    ]
    for key in keys:
        sec = GUIDE_SECTIONS[key]
        lines.append(f"\n## {sec['title']}  (topic: {key})")
        lines.append(f"  {sec['summary']}")
        lines.append("  Commands:")
        for cmd in sec["commands"]:
            lines.append(f"    $ {cmd}")
    return "\n".join(lines)
