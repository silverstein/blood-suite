# Blood Suite

[![Blood Suite CI](https://github.com/silverstein/blood-suite/actions/workflows/ci.yml/badge.svg)](https://github.com/silverstein/blood-suite/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**Three compile-time air-gapped, formally verified (`pkg/verify`), zero-upload WebAssembly open-source tools written in [Blood `v0.0.26`](https://github.com/anomalyco/blood)** targeting expensive, high-friction compliance software in Legal, Healthcare, and SEC Financial Reporting.

**Live Showcase Hub:** [`https://blood-suite.vercel.app`](https://blood-suite.vercel.app)
**Prebuilt Binaries & WASM Bundles:** [`GitHub Releases (v0.2.0)`](https://github.com/silverstein/blood-suite/releases/tag/v0.2.0)

| Project | Sector Disrupted | Live Zero-Upload WASM | Native Binary | WASM Size (Raw / Gzip) | `pkg/verify` Formal Proof | MCP Server |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **[Docket](./docket/README.md)** (`v0.4.0`) | Legal E-Discovery (Relativity / Everlaw) | [`docket-wasm.vercel.app`](https://docket-wasm.vercel.app) | `7.8 MB` (+ macOS Metal GUI) | `141.2 KB` / `51.5 KB` (`0` imports) | `811 states, 6372 edges` (`2/2` mutants) | 6 tools |
| **[ClaimCheck](./claimcheck/README.md)** (`v0.2.0`) | Healthcare X12 (`837P`/`837I`/`835`/`270`/`271`) | [`claimcheck-wasm.vercel.app`](https://claimcheck-wasm.vercel.app) | `746 KB` | `234.9 KB` / `93.1 KB` (`0` imports) | `25 states, 50 edges` (`2/2` mutants) | 4 tools |
| **[LedgerProof](./ledgerproof/README.md)** (`v0.3.0`) | SEC EDGAR iXBRL / XBRL Audits (MNPI) | [`ledgerproof-wasm.vercel.app`](https://ledgerproof-wasm.vercel.app) | `~740 KB` | `242.9 KB` / `87.8 KB` (`0` imports) | `86 states, 147 edges` (`2/2` mutants) | 4 tools |

## Install via Homebrew (`silverstein/homebrew-tap`)

```sh
brew install silverstein/tap/ledgerproof   # macOS arm64 & Linux x86_64
brew install silverstein/tap/claimcheck    # macOS arm64 & Linux x86_64
brew install silverstein/tap/docket        # macOS arm64
```

## Real-World Benchmark: 6/6 Mag-6 SEC EDGAR Form 10-K Filings

Verified directly against raw Inline XBRL (`.htm`) Form 10-K filings pulled from `sec.gov` (**`18.28 MB`** total HTML, **`2,016`** contexts filtered, **`7,786`** numeric facts parsed, **`$3.15T`** combined assets, **`0`** errors across all 6 filings, **`38.08 ms`** total inside freestanding `ledgerproof_auditor.wasm` with `0` host imports):

| Company | Raw iXBRL | Contexts (Cons / Total) | Facts | Rules | Status | Total Assets (Exact) | WASM Time |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Apple (`AAPL`)** | `1.57 MB` | `9 / 181` | `1,053` | `25` | `PASS` (0 err, 0 warn) | `$404,548,000,000` | `9.17 ms` (cold) |
| **Nvidia (`NVDA`)** | `1.88 MB` | `12 / 281` | `1,110` | `23` | `PASS` (0 err, 0 warn) | `$206,803,000,000` | `4.12 ms` |
| **Microsoft (`MSFT`)** | `8.19 MB` | `20 / 446` | `1,565` | `23` | `PASS` (0 err, 0 warn) | `$758,376,000,000` | `10.61 ms` |
| **Amazon (`AMZN`)** | `1.88 MB` | `18 / 373` | `1,342` | `19` | `PASS` (0 err, 1 restricted-cash warn) | `$818,042,000,000` | `4.60 ms` |
| **Meta (`META`)** | `2.26 MB` | `21 / 291` | `1,117` | `21` | `PASS` (0 err, 1 restricted-cash warn) | `$366,021,000,000` | `4.22 ms` |
| **Alphabet (`GOOGL`)** | `2.50 MB` | `13 / 444` | `1,599` | `21` | `PASS` (0 err, 0 warn) | `$595,281,000,000` | `5.36 ms` |

## Honest Scope & Boundaries

- **LedgerProof (`v0.3.0`):** Passes 6/6 real Fortune 500 Mag-6 10-K Inline XBRL filings (multi-context, dimensional segment filtering, ASC 280 `NoncurrentAssets` disambiguation, ASU 2016-18 FX tags, derived liabilities when omitted, prior-year cash roll-forward, `scale`, `sign`, `xsi:nil`, nested footnote textblocks). Does not yet resolve `ix:continuation` chains or load external SEC calculation linkbase `.xml` sidecars.
- **ClaimCheck (`v0.2.0`):** Ships exact integer-cent SNIP-3 balancing, clean-room `837P`/`837I`/`835`/`270`/`271` parsing, CARC/RARC translation, and deterministic `999`/`277CA`/`835` simulation with **56** high-frequency public Medicare NCCI PTP pairs and **45+** MUE limits (not CMS's full ~2M-row quarterly CSV dataset).
- **Docket (`v0.4.0`):** Pure-Blood document extraction (`.txt`, `.md`, `.docx`, `.eml`/`.mbox`, PDF `/ToUnicode` CMap), `bsqlite` FTS5, Relativity `.DAT`/`.OPT` QA, Bates-stamped HTML production sheets, and SSA/Luhn/ABA PII redaction. Flags image-only/scanned PDFs (`NeedsOcr`) rather than bundling a Tesseract OCR engine.

## Why Blood?

1. **Compile-Time Air-Gaps (`caps`):** Every native package declares its exact capability ceiling in `package.blood` without `.Net` or `.Process`. Privileged legal evidence, HIPAA PHI, and pre-release SEC MNPI cannot be exfiltrated over the network by the app or any dependency.
2. **Built-In Exhaustive Formal Verification (`pkg/verify`):** Core invariants (privilege firewall & Bates monotonicity, zero double-payment & cent conservation, double-entry `Assets == Liabilities + Equity` & cash-flow conservation) are exhaustively model-checked with live mutation gates inside `blood test`.
3. **Zero-Import Freestanding WASM (`wasm32-unknown-unknown`):** The same Blood audit engines compile to tiny browser WASM modules with `0` host imports, running offline with zero cloud upload and no BAA required.
4. **Native Local MCP Servers (`pkg/mcp`):** Every binary doubles as an air-gapped stdio MCP server for Claude Code, Codex, and Cursor.

## Quick Start (Build from Source)

Install [Blood `v0.0.26`](https://github.com/anomalyco/blood/releases/tag/v0.0.26), then run any package:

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

## License

MIT License. See [LICENSE](./LICENSE).
