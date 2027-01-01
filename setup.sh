#!/bin/sh
set -eu
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Install Node.js 22 or newer to run the tests." >&2
  exit 1
fi
node --check index.js
node --check geometry.js
node --test
