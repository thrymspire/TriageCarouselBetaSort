"""Tests for Universal Fast Preview (/api/triage/peek) and HTTP Range byte streaming."""

import json
import threading
import urllib.request
import zipfile
from pathlib import Path
from PIL import Image

from bipartite.hud import create_hud_server
from bipartite.preview import detect_magic_signature, peek_file_preview


def test_peek_covers_all_file_types(tmp_path: Path) -> None:
    # 1. Image
    png = tmp_path / "shot.png"
    Image.new("RGB", (20, 15), (95, 251, 241)).save(png, format="PNG")
    p_img = peek_file_preview(png, "shot.png")
    assert p_img["preview_kind"] == "image"
    assert p_img["magic_type"] == "PNG Image"
    assert p_img["metadata"]["width"] == 20

    # 2. CSV Table
    csv_f = tmp_path / "metrics.csv"
    csv_f.write_text("col_a,col_b\n1,alpha\n2,beta\n", encoding="utf-8")
    p_csv = peek_file_preview(csv_f, "metrics.csv")
    assert p_csv["preview_kind"] == "table"
    assert p_csv["table"]["headers"] == ["col_a", "col_b"]
    assert len(p_csv["table"]["rows"]) == 2

    # 3. ZIP Archive listing
    zf_path = tmp_path / "bundle.zip"
    with zipfile.ZipFile(zf_path, "w") as zf:
        zf.writestr("inside/readme.txt", "hello from zip")
    p_zip = peek_file_preview(zf_path, "bundle.zip")
    assert p_zip["preview_kind"] == "archive"
    assert any(e["name"] == "inside/readme.txt" for e in p_zip["archive_entries"])

    # 4. DOCX Office text peek
    docx_path = tmp_path / "memo.docx"
    with zipfile.ZipFile(docx_path, "w") as zf:
        zf.writestr(
            "word/document.xml",
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            "<w:body><w:p><w:r><w:t>Executive Summary Text</w:t></w:r></w:p></w:body></w:document>",
        )
    p_doc = peek_file_preview(docx_path, "memo.docx")
    assert p_doc["preview_kind"] == "text"
    assert "Executive Summary Text" in p_doc["text_preview"]

    # 5. Binary fallback with magic signature + hex + printable strings
    bin_path = tmp_path / "model.gguf"
    bin_path.write_bytes(b"GGUF\x03\x00\x00\x00\x00\x00\x00\x00vanguard_test_weight\x00\xff\xfe")
    p_bin = peek_file_preview(bin_path, "model.gguf")
    assert p_bin["preview_kind"] == "binary"
    assert "GGUF" in p_bin["magic_type"]
    assert "47 47 55 46" in p_bin["hex_preview"]
    assert any("vanguard_test_weight" in s for s in p_bin["strings_preview"])

    # 6. Magic signature detection check
    assert detect_magic_signature(b"SQLite format 3\x00rest") == "SQLite 3 Database"


def test_hud_peek_and_http_range_streaming(tmp_path: Path) -> None:
    archive = tmp_path / "peek_archive"
    archive.mkdir()
    sample = archive / "sample.bin"
    sample.write_bytes(b"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ")

    server = create_hud_server(vault_root=archive, host="127.0.0.1", port=0)
    _, port = server.server_address[0], server.server_address[1]
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    base = f"http://127.0.0.1:{port}"
    try:
        # Peek endpoint
        with urllib.request.urlopen(f"{base}/api/triage/peek?path=sample.bin") as r:
            assert r.status == 200
            data = json.loads(r.read().decode("utf-8"))
            assert data["filename"] == "sample.bin"
            assert data["size_bytes"] == 36

        # HTTP Range partial byte request (206 Partial Content)
        req = urllib.request.Request(f"{base}/api/triage/preview?path=sample.bin", headers={"Range": "bytes=10-15"})
        with urllib.request.urlopen(req) as r:
            assert r.status == 206
            assert r.headers.get("Content-Range") == "bytes 10-15/36"
            assert r.read() == b"ABCDEF"
    finally:
        server.shutdown()
        server.server_close()
