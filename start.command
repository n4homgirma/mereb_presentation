#!/bin/bash
# Mereb Pay launch deck: double-click to start (macOS).
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Install it from nodejs.org (LTS), then double-click this again."
  read -r -p "Press Enter to close."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "First run: installing (needs internet, once)…"
  npm install || { read -r -p "Install failed. Press Enter to close."; exit 1; }
fi

# caffeinate keeps the laptop and its display awake while the show runs.
caffeinate -dims node scripts/start.mjs "$@"
read -r -p "The show has stopped. Press Enter to close."
