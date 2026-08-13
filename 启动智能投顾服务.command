#!/bin/zsh
set -e
cd "$(dirname "$0")"

if command -v node >/dev/null 2>&1; then
  NODE_BIN="$(command -v node)"
elif [[ -x "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" ]]; then
  NODE_BIN="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
else
  echo "Node.js 18+ is required. Download it from https://nodejs.org/"
  read -r "?Press Enter to close..."
  exit 1
fi

open "http://localhost:${PORT:-4173}"
"$NODE_BIN" server.js
