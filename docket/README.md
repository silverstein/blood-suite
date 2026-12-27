# Docket (v0.4.0)

**Local-First, Compile-Time Air-Gapped E-Discovery & Legal Evidence Vault** written in [Blood](https://github.com/anomalyco/blood).

An open-source, zero-cloud alternative to Relativity, Everlaw, and Logikcull for boutique litigation practices, legal teams, and AI-assisted document review.

- **Live Zero-Upload Browser Tool (WASM):** [`https://docket-wasm.vercel.app`](https://docket-wasm.vercel.app) (`129.9 KB` raw / `48.3 KB` gzipped, `0` host imports, `0` bytes uploaded)
- **Compile-Time Air-Gap:** `caps: [.Fs, .Stdio, .Env, .Clock]` (zero `.Net`, zero `.Process` anywhere in the app or dependency graph)
- **Formally Verified Privilege Firewall (`pkg/verify`):** Exhaustive BFS proof (`811 states, 6372 edges, depth 6`) proving privileged/withheld documents can never enter `.DAT`/`.OPT` productions and rolling Bates numbers never overlap, backed by a `2/2` mutation gate.

## Features

- **Pure-Blood Document Extraction:** `.txt`, `.md`, `.docx` (`pkg/zip` + `pkg/xml`), `.eml`/`.mbox` (with thread subject normalization), and `.pdf` (including `/ToUnicode` CMap decoding and MacRoman/WinAnsi encodings).
- **Scanned-PDF OCR Detection:** Flags image-only / non-searchable PDFs (`NeedsOcr`) before discovery production so attorneys never silently miss scanned exhibits.
- **Pre-Production PII & Redaction Gate:** Detects US SSNs (SSA area/group/serial rules), payment card numbers (strict Luhn mod-10), US bank ABA routing numbers (Federal Reserve 3-7-1 checksum), and EINs with masked-only audit reports (`pii_audit.csv`) and automatic `[REDACTED-*]` redaction.
- **Relativity Concordance `.DAT` / Opticon `.OPT` + Bates Sheets:** Exports verified load files, separate `privilege_log.csv`, `pii_audit.csv`, and print-ready Bates-stamped HTML production sheets (`bates_sheets/`), while persisting review tags and rolling Bates counters in pure-Blood `bsqlite` with FTS5 Porter stemming.
- **Native macOS GPU Workstation (`Docket.app`):** Metal-rendered desktop UI with native `NSOpenPanel` folder picker, Finder reveal, and live load-file export.
- **6-Tool Air-Gapped MCP Server (`docket mcp`):** `docket_census`, `docket_search`, `docket_validate_loadfiles`, `docket_audit_pii`, `docket_verify_firewall`, and `docket_cases`.

## Quick Start

```sh
# Build & verify
blood check && blood lint && blood test
blood build -o ./docket

# CLI commands
./docket census /path/to/case-folder                      # Zero-content private census
./docket search /path/to/case-folder "indemnification"    # Ranked 1-provision search
./docket fts /path/to/case-folder "indemnify"             # bsqlite FTS5 Porter search
./docket audit /path/to/case-folder --redact-out ./audit  # PII + scanned-PDF OCR audit
./docket export /path/to/case-folder --out ./prod --prefix CASE --redact
./docket validate ./prod/production.dat ./prod/production.opt
./docket verify                                           # pkg/verify formal proof + mutation gate
./docket ui /path/to/case-folder                          # Native GPU desktop app
./docket mcp                                              # Air-gapped stdio MCP server
```

## License

MIT License. See [LICENSE](./LICENSE).
