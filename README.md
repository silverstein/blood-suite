# Blood Suite

[![Blood Suite CI](https://github.com/silverstein/blood-suite/actions/workflows/ci.yml/badge.svg)](https://github.com/silverstein/blood-suite/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**Three compile-time air-gapped, formally verified (`pkg/verify`), zero-upload WebAssembly open-source tools written in [Blood `v0.0.26`](https://github.com/anomalyco/blood)** targeting expensive, high-friction compliance software in Legal, Healthcare, and SEC Financial Reporting.

**Live Showcase Hub:** [`https://blood-suite.vercel.app`](https://blood-suite.vercel.app)
**Prebuilt Binaries & WASM Bundles:** [`GitHub Releases (v0.1.0)`](https://github.com/silverstein/blood-suite/releases/tag/v0.1.0)

| Project | Sector Disrupted | Live Zero-Upload WASM | Native Binary | WASM Size (Raw / Gzip) | `pkg/verify` Formal Proof | MCP Server |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **[Docket](./docket/README.md)** (`v0.4.0`) | Legal E-Discovery (Relativity / Everlaw) | [`docket-wasm.vercel.app`](https://docket-wasm.vercel.app) | `7.8 MB` (+ macOS Metal GUI) | `141.2 KB` / `51.5 KB` (`0` imports) | `811 states, 6372 edges` (`2/2` mutants) | 6 tools |
| **[ClaimCheck](./claimcheck/README.md)** (`v0.2.0`) | Healthcare X12 (`837P`/`837I`/`835`/`270`/`271`) | [`claimcheck-wasm.vercel.app`](https://claimcheck-wasm.vercel.app) | `746 KB` | `234.9 KB` / `93.1 KB` (`0` imports) | `25 states, 50 edges` (`2/2` mutants) | 4 tools |
| **[LedgerProof](./ledgerproof/README.md)** (`v0.2.0`) | SEC EDGAR iXBRL / XBRL Audits (MNPI) | [`ledgerproof-wasm.vercel.app`](https://ledgerproof-wasm.vercel.app) | `~740 KB` | `242.8 KB` / `87.7 KB` (`0` imports) | `86 states, 147 edges` (`2/2` mutants) | 4 tools |

## Real-World Benchmark: Apple Inc. FY2026 Form 10-K

Verified against Apple's real **1.65 MB** Inline XBRL filing (`aapl-20260926.htm`, accession `0000320193-26-000026`) pulled directly from `sec.gov`:

- **Contexts parsed:** `181` total (`172` dimensional/segment contexts filtered out, `9` consolidated kept)
- **Numeric facts parsed:** `1,053` of `1,060` `ix:nonFraction` tags (the other 7 are `xsi:nil="true"` or text placeholders)
- **Rules evaluated:** `25` SEC EFM & FASB DQC checks (`0` errors, `0` warnings)
- **Key figures reconciled to the exact penny:** Assets `$404,548,000,000` == Liabilities `$292,455,000,000` + Equity `$112,093,000,000`; Revenues `$478,834,000,000`; Net Income `$132,175,000,000`; Ending Cash `$36,305,000,000`
- **Speed:** **`13.39 ms`** inside freestanding `ledgerproof_auditor.wasm` (Node 24, `0` host imports) and **`0.12 s`** end-to-end native CLI including disk I/O

## Honest Scope & Boundaries

- **LedgerProof (`v0.2.0`):** Genuinely verifies real multi-MB Fortune 500 10-K Inline XBRL filings (multi-context, dimensional segment filtering, prior-year cash roll-forward, `scale`, `sign`, `xsi:nil`, nested footnote textblocks). Does not yet resolve `ix:continuation` chains or load full SEC calculation linkbase `.xml` sidecars.
- **ClaimCheck (`v0.2.0`):** Ships exact integer-cent SNIP-3 balancing, clean-room `837P`/`837I`/`835`/`270`/`271` parsing, CARC/RARC translation, and deterministic `999`/`277CA`/`835` simulation with **56** high-frequency public Medicare NCCI PTP pairs and **45+** MUE limits (not CMS's full 2M-row quarterly CSV dataset).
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
