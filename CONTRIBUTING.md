# Contributing to Blood Suite

All packages in this repository are written in [Blood](https://github.com/anomalyco/blood) and follow three non-negotiable engineering rules:

1. **Compile-Time Air-Gaps:** Never add `.Net` or `.Process` to `caps` in any `package.blood`. Sensitive legal, healthcare, and pre-release financial documents must remain strictly local.
2. **Clean-Room IP:** Never bundle copyrighted third-party tables or schemas (such as ASC X12 TR3 dictionaries). Stick to open syntax specifications, mathematical identities, and public-domain federal rules.
3. **Full Verification Gate:** Every PR must pass with zero lint warnings and all formal `pkg/verify` proofs green:
   ```sh
   blood check
   blood lint
   blood test
   ```
