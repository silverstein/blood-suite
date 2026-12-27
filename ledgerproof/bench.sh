#!/usr/bin/env sh
set -eu
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
echo "=== LedgerProof v0.1 Benchmark ==="
/usr/bin/time -p "$DIR/ledgerproof" demo >/dev/null
/usr/bin/time -p "$DIR/ledgerproof" verify
