# LedgerProof (v0.3.0)

**Air-Gapped SEC EDGAR Inline XBRL (iXBRL) / XBRL Financial Statement Arithmetic & Sign Verifier** written in [Blood `v0.0.26`](https://github.com/anomalyco/blood).

- **Live Zero-MNPI Browser Tool (WASM):** [`https://ledgerproof-wasm.vercel.app`](https://ledgerproof-wasm.vercel.app) (`242.9 KB` raw / `87.8 KB` gzipped, `0` host imports, `0` bytes uploaded)
- **Install via Homebrew:** `brew install silverstein/tap/ledgerproof`
- **Verified 6/6 on Real Mag-6 Form 10-Ks (`18.28 MB` raw HTML, `7,786` facts, `$3.15T` combined assets, `0` errors in `38.08 ms` total WASM):**
  - `AAPL` (`1.57 MB`): `9/181` ctx, `1,053` facts, `25` rules, `0` errors, `0` warnings (`9.17 ms` cold WASM)
  - `NVDA` (`1.88 MB`): `12/281` ctx, `1,110` facts, `23` rules, `0` errors, `0` warnings (`4.12 ms` WASM)
  - `MSFT` (`8.19 MB`): `20/446` ctx, `1,565` facts, `23` rules, `0` errors, `0` warnings (`10.61 ms` WASM)
  - `AMZN` (`1.88 MB`): `18/373` ctx, `1,342` facts, `19` rules, `0` errors, `1` restricted-cash warn (`4.60 ms` WASM)
  - `META` (`2.26 MB`): `21/291` ctx, `1,117` facts, `21` rules, `0` errors, `1` restricted-cash warn (`4.22 ms` WASM)
  - `GOOGL` (`2.50 MB`): `13/444` ctx, `1,599` facts, `21` rules, `0` errors, `0` warnings (`5.36 ms` WASM)
- **Compile-Time Air-Gap:** `caps: [.Fs, .Stdio, .Env]` (zero `.Net`, zero `.Process`; pre-release 10-K/10-Q/S-1 numbers can never leave the machine)
- **Formally Verified Double-Entry Invariants (`pkg/verify`):** Exhaustive BFS proof (`86 states, 147 edges, depth 3`) proving `Assets == Liabilities + Equity` and `Cash == BeginningCash + OperatingCF + InvestingCF + FinancingCF` across all journal transitions and period closes, backed by a `2/2` mutation gate.

## Features

- **Exact Signed Integer-Cent Arithmetic (`i64`):** Zero floating-point drift on billion-dollar financial statements; catches `$0.01` balance sheet imbalances cleanly and guards against `i64` overflow on >18-digit footnote strings.
- **Real-World Multi-Context iXBRL Parser:** Parses `<xbrli:context>` blocks anywhere in the filing, filters out dimensional/segment contexts (`segment`, `explicitMember`, `typedMember`), disambiguates ASC 280 footnote `us-gaap:NoncurrentAssets`, handles ASU 2016-18 FX cash flow variants, derives implied liabilities when standalone `us-gaap:Liabilities` is omitted alongside `LiabilitiesAndStockholdersEquity`, rolls forward prior-year opening cash (`BeginningCash`), handles `scale`, `sign`, `xsi:nil="true"`, `zerodash`, and nested `<ix:nonFraction>` facts wrapped inside `<ix:nonNumeric>` footnote blocks.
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
