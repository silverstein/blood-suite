#!/usr/bin/env sh
set -eu
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
echo "=== Docket v0.4 Benchmark ==="
/usr/bin/time -p "$DIR/docket" verify
if [ -n "${1:-}" ] && [ -d "$1" ]; then
  /usr/bin/time -p "$DIR/docket" audit "$1"
fi
