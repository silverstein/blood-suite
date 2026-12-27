# Blood Suite

[![Blood Suite CI](https://github.com/silverstein/blood-suite/actions/workflows/ci.yml/badge.svg)](https://github.com/silverstein/blood-suite/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**Three compile-time air-gapped, formally verified (`pkg/verify`), zero-upload WebAssembly open-source tools written in [Blood](https://github.com/anomalyco/blood)** targeting expensive, high-friction compliance software in Legal, Healthcare, and SEC Financial Reporting.

**Live Showcase Hub:** [`https://blood-suite.vercel.app`](https://blood-suite.vercel.app)

| Project | Sector Disrupted | Live Zero-Upload WASM | Native Binary | WASM Size (Raw / Gzip) | `pkg/verify` Formal Proof | MCP Server |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **[Docket](./docket/README.md)** (`v0.4.0`) | Legal E-Discovery (Relativity / Everlaw) | [`docket-wasm.vercel.app`](https://docket-wasm.vercel.app) | `7.8 MB` (+ macOS Metal GUI) | `129.9 KB` / `48.3 KB` (`0` imports) | `811 states, 6372 edges` (`2/2` mutants) | 6 tools |
| **[ClaimCheck](./claimcheck/README.md)** (`v0.2.0`) | Healthcare X12 (`837P`/`837I`/`835`/`270`/`271`) | [`claimcheck-wasm.vercel.app`](https://claimcheck-wasm.vercel.app) | `746 KB` | `232.1 KB` / `92.3 KB` (`0` imports) | `25 states, 50 edges` (`2/2` mutants) | 4 tools |
| **[LedgerProof](./ledgerproof/README.md)** (`v0.1.0`) | SEC EDGAR iXBRL / XBRL Audits (MNPI) | [`ledgerproof-wasm.vercel.app`](https://ledgerproof-wasm.vercel.app) | `730 KB` | `213.3 KB` / `76.1 KB` (`0` imports) | `86 states, 147 edges` (`2/2` mutants) | 4 tools |

## Why Blood?

1. **Compile-Time Air-Gaps (`caps`):** Every native package declares its exact capability ceiling in `package.blood` without `.Net` or `.Process`. Privileged legal evidence, HIPAA PHI, and pre-release SEC MNPI cannot be exfiltrated over the network by the app or any dependency.
2. **Built-In Exhaustive Formal Verification (`pkg/verify`):** Core invariants (privilege firewall & Bates monotonicity, zero double-payment & cent conservation, double-entry `Assets == Liabilities + Equity` & cash-flow conservation) are exhaustively model-checked with live mutation gates inside `blood test`.
3. **Zero-Import Freestanding WASM (`wasm32-unknown-unknown`):** The same Blood audit engines compile to tiny browser WASM modules with `0` host imports, running in `< 1 ms` offline with zero cloud upload and no BAA required.
4. **Native Local MCP Servers (`pkg/mcp`):** Every binary doubles as an air-gapped stdio MCP server for Claude Code, Codex, and Cursor.

## Repository Layout

- [`docket/`](./docket) and [`docket-wasm/`](./docket-wasm): Local-first e-discovery vault (`bsqlite` FTS5, pure-Blood PDF CMap + DOCX + EML/MBOX extraction, scanned-PDF OCR detection, SSN/Luhn-CC/ABA/EIN PII redaction gate, `.DAT`/`.OPT` + Bates-stamped HTML production export, macOS Metal GUI, and 6-tool MCP server).
- [`claimcheck/`](./claimcheck) and [`claimcheck-wasm/`](./claimcheck-wasm): Clean-room Healthcare X12 `837P`/`837I`/`835`/`270`/`271` SNIP-3 balancing engine, 56 public Medicare NCCI PTP edits, 45+ MUE limits, plain-English CARC/RARC denial translator, deterministic `999`/`277CA`/`835` simulator, and 4-tool MCP server.
- [`ledgerproof/`](./ledgerproof) and [`ledgerproof-wasm/`](./ledgerproof-wasm): Air-gapped SEC EDGAR Inline XBRL (iXBRL), XBRL XML, Filing JSON, and CSV verifier with 26 SEC EFM & FASB DQC arithmetic, sign-flip, EPS anti-dilution, and cross-statement cash tie-out rules, plus a 4-tool MCP server.
- [`site/`](./site): Static showcase hub deployed at `https://blood-suite.vercel.app`.

## Quick Start

Install [Blood v0.0.23](https://github.com/anomalyco/blood), then run any package:

```sh
# 1. Docket (Legal E-Discovery)
cd docket && blood check && blood lint && blood test && blood build -o ./docket
./docket verify

# 2. ClaimCheck (Healthcare X12)
cd ../claimcheck && blood check && blood lint && blood test && blood build -o ./claimcheck
./claimcheck demo

# 3. LedgerProof (SEC EDGAR iXBRL / XBRL)
cd ../ledgerproof && blood check && blood lint && blood test && blood build -o ./ledgerproof
./ledgerproof demo
```

### Connecting the Local MCP Servers

Each compiled binary speaks standard MCP JSON-RPC over stdio with zero network access:

```json
{
  "mcpServers": {
    "docket": { "command": "/path/to/docket", "args": ["mcp"] },
    "claimcheck": { "command": "/path/to/claimcheck", "args": ["mcp"] },
    "ledgerproof": { "command": "/path/to/ledgerproof", "args": ["mcp"] }
  }
}
```

## Clean-Room IP Notice

None of these packages bundle copyrighted third-party schemas or dictionaries (such as ASC X12 TR3 tables). All rules derive from open syntax standards, mathematical accounting identities, and US federal public-domain publications (CMS/CDC/SEC/FASB DQC).

## License

MIT License. See [LICENSE](./LICENSE).
