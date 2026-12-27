# ClaimCheck (v0.2.0)

**Air-Gapped Healthcare X12 (`837P` / `837I` / `835` / `270` / `271`) SNIP-3 Financial Balancing Engine, Public Federal CMS Scrubber, Plain-English CARC/RARC Denial Translator, and Deterministic Clearinghouse Simulator** written in [Blood](https://github.com/anomalyco/blood).

- **Live Zero-PHI Browser Tool (WASM):** [`https://claimcheck-wasm.vercel.app`](https://claimcheck-wasm.vercel.app) (`232.1 KB` raw / `92.3 KB` gzipped, `0` host imports, zero PHI upload, no BAA required)
- **Compile-Time Air-Gap:** `caps: [.Fs, .Stdio, .Env]` (zero `.Net`, zero `.Process`; Protected Health Information can never leave the machine)
- **Formally Verified Adjudication (`pkg/verify`):** Exhaustive BFS proof (`25 states, 50 edges, depth 5`) proving zero double-payments under duplicate resubmissions and exact cent conservation, backed by a `2/2` mutation gate.

## Clean-Room IP Separation

ClaimCheck bundles **zero copyrighted ASC X12 TR3 tables or schemas**. It implements ANSI X12 interchange syntax, exact integer-cent SNIP-3 financial balancing, operational CARC/RARC plain-English billing guidance, and US federal public-domain CMS/CDC rules:

- CMS 80840 NPI Luhn check digit validation
- CDC/CMS ICD-10-CM format validation
- **56 public Medicare NCCI PTP bundling edits** (E/M + global surgical procedures, bundled imaging, cardiac, lab, anesthesia, and minor procedures)
- **45+ Medicare MUE unit limits**
- **Institutional `837I` (UB-04)** Type of Bill (`CL1`) and `SV2` 4-digit revenue code validation (`0001` to `3199`)

## Features

- **Plain-English `835` Remittance Translator:** Decodes `CAS` group codes (`CO`, `PR`, `OA`, `PI`, `CR`), top ~31 CARC denial codes, and `LQ*HE` / `MOA` RARC remark codes into plain-English meanings and concrete billing-team actions.
- **`270` / `271` Eligibility & Benefits Decoder:** Extracts subscriber, payer, provider NPI, service dates (`DTP`), and `EB` benefit loops (Active Coverage, Copay, Coinsurance, Deductible, Out-of-Pocket Max, network status).
- **Deterministic Clearinghouse Simulator:** Given any raw `837P`, deterministically generates matching `999`, `277CA`, and SNIP-3-balanced `835` remittance responses for offline CI testing.
- **4-Tool Air-Gapped MCP Server (`claimcheck mcp`):** `claimcheck_scrub`, `claimcheck_simulate`, `claimcheck_translate_carc`, and `claimcheck_verify`.

## Quick Start

```sh
# Build & verify
blood check && blood lint && blood test
blood build -o ./claimcheck

# CLI commands
./claimcheck demo                  # Scrub mixed 837P + simulate 999/277CA/835 + run pkg/verify proof
./claimcheck scrub claims.837      # Scrub any 837P, 837I, 835, 270, or 271 locally
./claimcheck carc CO 97 M15        # Translate CAS group + CARC + optional RARC to plain English
./claimcheck sim claims.837        # Emit deterministic 999, 277CA, and balanced 835
./claimcheck verify                # Exhaustive formal proof + mutation gate
./claimcheck mcp                   # Air-gapped stdio MCP server (4 tools)
```

## License

MIT License. See [LICENSE](./LICENSE).
