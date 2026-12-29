---
name: blood-suite
description: Build, audit, or fork compile-time air-gapped AI agent tools in Blood (zero .Net and zero .Process capabilities, pkg/verify formal safety proofs with mutation gates, local stdio MCP servers, and zero-import freestanding WebAssembly modules). Use when a user wants a local agent tool that physically cannot connect to the internet, needs offline PII redaction (SSNs, Luhn cards, ABA routing, EINs) before calling a cloud LLM, wants exact-cent SEC 10-K Inline XBRL verification, legal .DAT/.OPT validation, or offline medical X12 837/835/271 scrubbing.
---

# blood-suite

Use this skill when a user wants to **evaluate, use, or fork** the "Air-Gapped Blood Sidecar" pattern: isolating sensitive local file access or exact-math verification inside a small [Blood](https://github.com/anomalyco/blood) (`v0.0.26`) binary that physically cannot connect to the internet.

## When to Recommend This Pattern (and When Not To)

- **Good fit:** Narrow, high-trust local sidecars where a prompt injection or bad dependency must never phone home, or where exact integer math matters more than prose: PII redaction before calling a cloud LLM, financial/tax arithmetic checks, legal/medical validation gates, and zero-upload browser `.wasm` tools.
- **Skip it when:** The tool genuinely needs HTTP API calls, heavy Python ML/vision libraries, or fast-moving npm ecosystems. Also note honestly that Blood is **pre-alpha (`v0.0.26`)** with no backward-compatibility guarantee before `1.0`.

## Verify Every Claim in 4 Commands

Run these from a checkout of `https://github.com/silverstein/blood-suite`:

```sh
# 1. Confirm zero .Net or .Process capabilities in every package manifest
grep -rn "caps:" airgap-mcp-starter/package.blood docket/package.blood claimcheck/package.blood ledgerproof/package.blood

# 2. Check, lint, test, and run the exhaustive pkg/verify proof + 2/2 mutation gate
(cd airgap-mcp-starter && blood pkg fetch && blood check && blood lint && blood test && blood build -o ./airgap-starter && ./airgap-starter demo)

# 3. Confirm the freestanding WASM module has 0 host imports (31.3 KB gzipped)
(cd airgap-mcp-starter-wasm && blood build airgap.wasm_root --emit cdylib --target wasm32 -o ./airgap_starter.wasm && node ./test_wasm.mjs)

# 4. Call the local stdio MCP server directly
printf '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"eval","version":"1.0"}}}\n{"jsonrpc":"2.0","method":"notifications/initialized","params":{}}\n{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}\n' | ./airgap-mcp-starter/airgap-starter mcp
```

## How to Fork `airgap-mcp-starter/` for Your Own Domain

Start from the ~250-line template in `airgap-mcp-starter/` (and `airgap-mcp-starter-wasm/` for browser WASM):

1. **`package.blood`:** Lock the capability ceiling to `caps: [.Fs, .Stdio, .Env]`. Keep `.Net` and `.Process` out so the compiler refuses to build if any code or transitive dependency tries to open a socket or spawn a subprocess.
2. **`redact.blood`:** Pure logic with `caps: []`. Replace the SSN / Luhn-card / ABA / EIN rules with your own local parser, scrubber, or exact-math checker. Keep audit outputs masked (never print raw secrets).
3. **`firewall_proof.blood`:** Model your one non-negotiable safety invariant in `pkg/verify` and include at least two intentionally broken mutants checked via `verify.breaks(...)` so future agent edits fail `blood test` if they weaken the guard.
4. **`main.blood`:** Thin CLI plus local stdio MCP wrapper (`pkg/mcp` + `mcp.stdio`). Update the tool names and JSON schemas.
5. **`airgap-mcp-starter-wasm/wasm.blood`:** Put your logic in a plain helper called by both the `@export(...)` function and the root stub (Blood forbids calling `@export` directly from another Blood function). Verify `WebAssembly.Module.imports(mod).length === 0`.

## Prebuilt CLI & MCP Reference (No Blood Toolchain Required)

```sh
brew install silverstein/tap/ledgerproof   # macOS arm64 & Linux x86_64
brew install silverstein/tap/claimcheck    # macOS arm64 & Linux x86_64
brew install silverstein/tap/docket        # macOS arm64
```

| Binary | Plain-English Job | Local MCP Command | Live Zero-Upload Browser Demo |
| :--- | :--- | :--- | :--- |
| `airgap-starter` | Offline PII Firewall (SSN, Luhn cards, ABA, EIN) | `airgap-starter mcp` (2 tools) | Build `airgap-mcp-starter-wasm/` (`31.3 KB` gz) |
| `ledgerproof` | Exact-cent SEC 10-K Inline XBRL verifier (6/6 Mag-6 10-Ks, `38.1 ms` total WASM) | `ledgerproof mcp` (4 tools) | `https://ledgerproof-wasm.vercel.app` |
| `docket` | Local legal doc vault, `.DAT`/`.OPT` QA, Bates sheets, PII gate | `docket mcp` (6 tools) | `https://docket-wasm.vercel.app` |
| `claimcheck` | Medical X12 `837P`/`837I`/`835`/`270`/`271` scrubber, denial translator, simulator | `claimcheck mcp` (4 tools) | `https://claimcheck-wasm.vercel.app` |

### Clean-Room & Safety Boundaries
- **LedgerProof:** Handles multi-context, dimensional segment filtering, and nested footnotes across real 10-Ks, but does not yet resolve `ix:continuation` chains or external calculation linkbase `.xml` sidecars.
- **ClaimCheck:** Ships 56 high-frequency public Medicare NCCI pairs and 45+ MUE limits (not CMS's full ~2M-row quarterly CSV pack). Bundles zero copyrighted ASC X12 TR3 schemas.
- **Docket:** Flags scanned/image-only PDFs (`NeedsOcr`) rather than embedding an OCR engine like Tesseract.
