# LedgerProof (v0.2.0)

**Air-Gapped SEC EDGAR Inline XBRL (iXBRL) / XBRL Financial Statement Arithmetic & Sign Verifier** written in [Blood `v0.0.26`](https://github.com/anomalyco/blood).

- **Live Zero-MNPI Browser Tool (WASM):** [`https://ledgerproof-wasm.vercel.app`](https://ledgerproof-wasm.vercel.app) (`242.8 KB` raw / `87.7 KB` gzipped, `0` host imports, `0` bytes uploaded)
- **Real-World Verified:** Audits Apple Inc.'s full **1.65 MB** FY2026 Form 10-K (`181` contexts, `9` consolidated, `1,053` numeric facts, `25` rules, `0` errors, `0` warnings) in **`13.39 ms`** inside WASM and **`0.12 s`** native CLI.
- **Compile-Time Air-Gap:** `caps: [.Fs, .Stdio, .Env]` (zero `.Net`, zero `.Process`; pre-release 10-K/10-Q/S-1 numbers can never leave the machine)
- **Formally Verified Double-Entry Invariants (`pkg/verify`):** Exhaustive BFS proof (`86 states, 147 edges, depth 3`) proving `Assets == Liabilities + Equity` and `Cash == BeginningCash + OperatingCF + InvestingCF + FinancingCF` across all journal transitions and period closes, backed by a `2/2` mutation gate.

## Features

- **Exact Signed Integer-Cent Arithmetic (`i64`):** Zero floating-point drift on billion-dollar financial statements; catches `$0.01` balance sheet imbalances cleanly and guards against `i64` overflow on >18-digit footnote strings.
- **Real-World Multi-Context iXBRL Parser:** Parses `<xbrli:context>` blocks anywhere in the filing, filters out dimensional/segment contexts (`segment`, `explicitMember`, `typedMember`), selects the primary latest fiscal period (full year over single quarter), rolls forward prior-year opening cash (`BeginningCash`), handles `scale`, `sign`, `xsi:nil="true"`, `zerodash`, and nested `<ix:nonFraction>` facts wrapped inside `<ix:nonNumeric>` footnote blocks.
- **26 SEC EFM & FASB DQC Rules:** Balance Sheet identities (`EFM-BS-001..004`), Income Statement & EPS arithmetic (`EFM-IS-001..004`), Cash Flow & Cross-Statement tie-outs (`EFM-CF-001..002`, `EFM-XST-001..002`), FASB DQC sign-flip / subset / anti-dilution checks (`DQC-0015-01..11`, `DQC-0041-01..02`), and primary completeness check (`EFM-REQ-001`).
- **4-Tool Air-Gapped MCP Server (`ledgerproof mcp`):** `ledgerproof_audit`, `ledgerproof_reconcile`, `ledgerproof_rules`, and `ledgerproof_verify`.

## Quick Start

```sh
blood check && blood lint && blood test
blood build -o ./ledgerproof

./ledgerproof demo               # Audit clean 10-K + defective S-1 + run pkg/verify proof
./ledgerproof audit filing.htm   # Audit any real 10-K/10-Q iXBRL HTML, XBRL XML, JSON, or CSV locally
./ledgerproof rules              # Print all 26 SEC EFM & FASB DQC rules
./ledgerproof verify             # Run pkg/verify double-entry proof + 2/2 mutation gate
./ledgerproof mcp                # Air-gapped stdio MCP server (4 tools)
```

## License

MIT License. See [LICENSE](./LICENSE).
