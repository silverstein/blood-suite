# Air-Gapped Blood MCP Starter (Offline PII Firewall)

Fork these 4 files to build your own **compile-time air-gapped AI agent tool** in ~5 minutes.

## Why fork this instead of writing a Python/Node MCP server?
1. **No internet capability (`package.blood`):** Declares `caps: [.Fs, .Stdio, .Env]`. If your code or any transitive dependency ever tries to touch `.Net` or `.Process`, the Blood compiler refuses to build it.
2. **Safety rules checked on every `blood test` (`firewall_proof.blood`):** Uses Blood's built-in `pkg/verify` model checker plus a `2/2` mutation gate so a future agent edit cannot silently bypass your firewall.
3. **One binary = CLI + local MCP tool (`main.blood`):** Exposes `pii_redact` and `pii_verify` over stdio directly to Claude Code, Codex, Cursor, or OpenClaw.
4. **Zero-import browser WASM (`../airgap-mcp-starter-wasm/`):** Compiles the exact same `redact.blood` file to a freestanding `.wasm` module with `0` host imports.

## Files to copy & swap
| File | Job | When forking |
| :--- | :--- | :--- |
| `package.blood` | Locks capability ceiling (`caps`) | Keep `.Net` and `.Process` out |
| `redact.blood` | Pure business logic (`caps: []`) | Swap for your own local parser/checker/scrubber |
| `firewall_proof.blood` | State-machine safety proof + mutation gate | Model the one rule that must never break |
| `main.blood` | CLI + stdio MCP wrapper (`pkg/mcp`) | Rename tools and JSON schemas |

## Run it
```sh
blood check && blood lint && blood test
blood build -o ./airgap-starter
./airgap-starter demo
./airgap-starter mcp
```
