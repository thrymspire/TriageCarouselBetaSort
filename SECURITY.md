# Security & Privacy Policy

`TriageCarouselBetaSort` is architected as a **sovereign, local-first, zero-telemetry** system with enforceable security and privacy boundaries verified by automated tests.

## Hard Security Guarantees

| Boundary | Enforcement |
| :--- | :--- |
| **Loopback-Only Binding (`BND-NET-01`)** | Every HTTP server (`./vanguard hud`, `hover`, `resume`, `atlas-serve`) rejects any host outside `{"127.0.0.1", "::1"}` with exit code `2` before creating a socket. |
| **Sandboxed File Previews** | Serving local HTML and SVG previews enforces `Content-Security-Policy: sandbox` and `X-Content-Type-Options: nosniff` to prevent script execution against the HUD origin. |
| **Filesystem Containment (`BND-FS-02`)** | Path validation (`validate_target_archive`) rejects system roots (`/`, `/etc`, `/usr`, `/var`, `/proc`, `/sys`, `/dev`, `/root`), write-protected `obsidian_Main`, and the tool's own directory. |
| **Sensitive Quarantine Isolation** | Files routed to `_quarantine/` remain uncompressed (never zipped), are ignored by Obsidian (`userIgnoreFilters`), and are hard-excluded from `Archive Manifest.md`, 3D Optical Globe previews, standalone Optical Atlas HTML exports, SeaweedFS sync plans, and future RAG workers. |
| **EXIF GPS Stripping (`BND-STORE-04`)** | Image metadata extraction strips GPS coordinates before persisting frontmatter or catalog metadata. |
| **Zero-Network HTML Artifacts** | Compiled Optical Atlas `.html` artifacts embed all assets inline, safely escape embedded JSON data against XSS/markup injection, and make zero outbound network calls. |

## Reporting a Vulnerability

If you discover a security issue (such as a loopback bypass, path traversal outside `--target`, CSP bypass, or sensitive quarantine leakage into exports), please open a private security advisory on GitHub or contact the repository maintainer directly rather than posting exploit details publicly.
