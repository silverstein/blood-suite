# LedgerProof (v0.1.0)

**Air-Gapped SEC EDGAR Inline XBRL (iXBRL) / XBRL Financial Statement Arithmetic & Sign Verifier** written in [Blood](https://github.com/anomalyco/blood).

Designed for CFOs, SEC reporting teams, pre-IPO S-1 preparers, auditors, and financial AI agents who need instant, exact-cent verification of Material Non-Public Information (MNPI) without uploading draft filings to cloud SaaS tools.

- **Live Zero-MNPI Browser Tool (WASM):** [`https://ledgerproof-wasm.vercel.app`](https://ledgerproof-wasm.vercel.app) (`213.3 KB` raw / `76.1 KB` gzipped, `0` host imports, `0` bytes uploaded)
- **Compile-Time Air-Gap:** `caps: [.Fs, .Stdio, .Env]` (zero `.Net`, zero `.Process`; pre-release 10-K/10-Q/S-1 numbers can never leave the machine)
- **Formally Verified Double-Entry Invariants (`pkg/verify`):** Exhaustive BFS proof (`86 states, 147 edges, depth 3`) proving `Assets == Liabilities + Equity` and `Cash == BeginningCash + OperatingCF + InvestingCF + FinancingCF` across all journal transitions and period closes, backed by a `2/2` mutation gate.

## Features

- **Exact Signed Integer-Cent Arithmetic (`i64`):** Zero floating-point drift on billion-dollar financial statements; catches `$0.01` balance sheet imbalances cleanly.
- **Multi-Format Clean-Room Parser:** Auto-detects Inline XBRL (`<ix:nonFraction scale="..." sign="-">`), XBRL XML instances (`<us-gaap:*>`), SEC Filing JSON, and quick CFO Trial Balance CSVs.
- **26 SEC EFM & FASB DQC Rules:**
  - Balance Sheet identities (`EFM-BS-001..004`): `Assets == Liabilities + Equity`, current/non-current rollups, and `LiabilitiesAndStockholdersEquity`.
  - Income Statement & EPS arithmetic (`EFM-IS-001..004`): Gross Profit, Operating Income, Net Income, and `BasicEPS * BasicShares` reconciliation.
  - Cash Flow & Cross-Statement tie-outs (`EFM-CF-001..002`, `EFM-XST-001..002`): Cash roll-forward, Balance Sheet Cash <-> Cash Flow Ending Cash tie-out, and Income Statement <-> Cash Flow Net Income tie-out.
  - FASB DQC Sign-Flip, Subset & Anti-Dilution checks (`DQC-0015-01..11`, `DQC-0041-01..02`): Catches negative `CostOfRevenue` / `OperatingExpenses` sign flips, `AssetsCurrent > Assets`, `Cash > AssetsCurrent`, and anti-dilutive `DilutedEPS > BasicEPS` on profitable filings.
- **4-Tool Air-Gapped MCP Server (`ledgerproof mcp`):** `ledgerproof_audit`, `ledgerproof_reconcile`, `ledgerproof_rules`, and `ledgerproof_verify`.

## Quick Start

```sh
# Build & verify
blood check && blood lint && blood test
blood build -o ./ledgerproof

# CLI commands
./ledgerproof demo               # Audit clean 10-K + defective S-1 + run pkg/verify proof
./ledgerproof audit filing.htm   # Audit any iXBRL HTML, XBRL XML, JSON, or CSV locally
./ledgerproof rules              # Print all 26 SEC EFM & FASB DQC rules
./ledgerproof verify             # Run pkg/verify double-entry proof + 2/2 mutation gate
./ledgerproof mcp                # Air-gapped stdio MCP server (4 tools)
```

## License

MIT License. See [LICENSE](./LICENSE).
