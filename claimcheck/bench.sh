#!/usr/bin/env sh
set -eu
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
echo "=== ClaimCheck v0.2 Benchmark ==="
/usr/bin/time -p "$DIR/claimcheck" demo >/dev/null
/usr/bin/time -p "$DIR/claimcheck" verify
