# Blood Suite

[![Blood Suite CI](https://github.com/silverstein/blood-suite/actions/workflows/ci.yml/badge.svg)](https://github.com/silverstein/blood-suite/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**Give your AI agent tools that literally cannot connect to the internet.**

Not a privacy policy. Not a system prompt. The [Blood](https://github.com/anomalyco/blood) (`v0.0.26`) compiler **refuses to build** these tools if they (or any dependency) try to access the network or spawn subprocesses.

This repo is meant to be **inspected by your agent and forked into your own stack**, not just installed as-is.

**Live site:** [`https://blood-suite.vercel.app`](https://blood-suite.vercel.app)
**Prebuilt binaries & WASM:** [`GitHub Releases (v0.2.0)`](https://github.com/silverstein/blood-suite/releases/tag/v0.2.0)

---

## Point Your Agent Here First

Install as an agent skill (Claude Code, Codex, Cursor, Gemini, or OpenClaw):

```sh
npx skills add silverstein/blood-suite
```

Or paste this prompt straight into your agent:

```text
Read https://github.com/silverstein/blood-suite (start with AGENT.md and airgap-mcp-starter/). Tell me honestly if this air-gapped Blood MCP pattern is legit, verify the claims, and tell me if we should fork airgap-mcp-starter for any sensitive workflows in our repo.
```

[`AGENT.md`](./AGENT.md) gives your agent 4 fast verification commands and honest caveats about when **not** to use Blood (it is pre-alpha `v0.0.26`).

---

## The Forkable Primitive: `airgap-mcp-starter/`

A tiny **Offline PII Firewall** (~250 lines) you can fork for any sensitive local workflow in ~5 minutes:

1. **No internet capability (`package.blood`):** `caps: [.Fs, .Stdio, .Env]`. Zero `.Net`, zero `.Process`. Prompt injection cannot phone home.
2. **Safety rules checked on every test (`firewall_proof.blood`):** Exhaustive model checking (`pkg/verify`: `25` states, `42` edges) plus a `2/2` mutation gate that fails `blood test` if a future agent edit leaks unredacted PII.
3. **One binary = CLI + local MCP tool (`main.blood`):** `617 KB` native binary exposing `pii_redact` (strips SSNs, Luhn-valid cards, ABA bank routing numbers, and EINs locally) and `pii_verify`.
4. **Zero-import browser WASM (`airgap-mcp-starter-wasm/`):** The exact same `redact.blood` compiles to **`31.3 KB` gzipped** (`86.3 KB` raw) with **`0` host imports**.

```sh
cd airgap-mcp-starter
blood check && blood lint && blood test
blood build -o ./airgap-starter
./airgap-starter demo
```

---

## 3 Heavy Real-World Proof-of-Concepts (Showing the Pattern Scales)

You probably do not need a new legal vault or medical clearinghouse tool. These three exist to prove the exact same **air-gapped Blood sidecar** pattern works on messy, multi-megabyte real-world work, and every core engine runs completely offline in your browser with `0` uploads:

| Project | Plain-English Job | Try Offline (Browser WASM) | Native Size | WASM (Raw / Gzip) | Safety Proof (`pkg/verify`) | Local MCP |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **[LedgerProof](./ledgerproof/README.md)** (`v0.3.0`) | Checks public company 10-K financial filings for exact math and sign errors without uploading pre-release financials | [`ledgerproof-wasm.vercel.app`](https://ledgerproof-wasm.vercel.app) | `~740 KB` | `242.9 KB` / `87.8 KB` (`0` imports) | `86` states, `147` edges (`2/2` mutants) | 4 tools |
| **[Docket](./docket/README.md)** (`v0.4.0`) | Searches local legal document folders, catches Bates numbering errors, builds privilege logs, and scrubs SSNs/cards offline | [`docket-wasm.vercel.app`](https://docket-wasm.vercel.app) | `7.8 MB` (+ macOS GUI) | `141.2 KB` / `51.5 KB` (`0` imports) | `811` states, `6372` edges (`2/2` mutants) | 6 tools |
| **[ClaimCheck](./claimcheck/README.md)** (`v0.2.0`) | Explains medical billing denial codes in plain English, catches double-billing, and simulates insurance responses offline | [`claimcheck-wasm.vercel.app`](https://claimcheck-wasm.vercel.app) | `746 KB` | `234.9 KB` / `93.1 KB` (`0` imports) | `25` states, `50` edges (`2/2` mutants) | 4 tools |

### Real-World Stress Test: 6/6 Mag-6 SEC Form 10-Ks (`38.08 ms` Total in WASM)

LedgerProof verified raw Inline XBRL `.htm` Form 10-K filings straight from `sec.gov` (**`18.28 MB`** total HTML, **`2,016`** contexts filtered, **`7,786`** numeric facts parsed, **`$3.15T`** combined assets, **`0`** errors across all 6 filings, **`0`** WASM host imports):

| Company | Raw File | Contexts (Cons / Total) | Facts | Rules | Status | Total Assets | WASM Time |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Apple (`AAPL`)** | `1.57 MB` | `9 / 181` | `1,053` | `25` | `PASS` (0 err, 0 warn) | `$404,548,000,000` | `9.17 ms` (cold) |
| **Nvidia (`NVDA`)** | `1.88 MB` | `12 / 281` | `1,110` | `23` | `PASS` (0 err, 0 warn) | `$206,803,000,000` | `4.12 ms` |
| **Microsoft (`MSFT`)** | `8.19 MB` | `20 / 446` | `1,565` | `23` | `PASS` (0 err, 0 warn) | `$758,376,000,000` | `10.61 ms` |
| **Amazon (`AMZN`)** | `1.88 MB` | `18 / 373` | `1,342` | `19` | `PASS` (0 err, 1 restricted-cash warn) | `$818,042,000,000` | `4.60 ms` |
| **Meta (`META`)** | `2.26 MB` | `21 / 291` | `1,117` | `21` | `PASS` (0 err, 1 restricted-cash warn) | `$366,021,000,000` | `4.22 ms` |
| **Alphabet (`GOOGL`)** | `2.50 MB` | `13 / 444` | `1,599` | `21` | `PASS` (0 err, 0 warn) | `$595,281,000,000` | `5.36 ms` |

### Honest Scope & Boundaries
- **LedgerProof:** Handles multi-context, dimensional segment filtering, and nested footnotes across real 10-Ks, but does not yet chase `ix:continuation` chains or load external calculation linkbase `.xml` sidecars.
- **ClaimCheck:** Ships **56** high-frequency public Medicare NCCI bundling pairs and **45+** MUE unit limits (not CMS's full ~2M-row quarterly CSV dataset). Clean-room: zero copyrighted ASC X12 TR3 tables bundled.
- **Docket:** Pure-Blood `.txt`/`.md`/`.docx`/`.eml`/`.mbox`/PDF CMap extraction plus `bsqlite` FTS5 and PII redaction. Flags scanned/image-only PDFs (`NeedsOcr`) rather than embedding an OCR engine.

### Optional Prebuilt Install (Homebrew) & Agent Skill
```sh
npx skills add silverstein/blood-suite     # Agent skill (SKILL.md)
brew install silverstein/tap/ledgerproof   # macOS arm64 & Linux x86_64
brew install silverstein/tap/claimcheck    # macOS arm64 & Linux x86_64
brew install silverstein/tap/docket        # macOS arm64
```

## License

MIT License. See [LICENSE](./LICENSE).
