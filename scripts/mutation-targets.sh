#!/usr/bin/env bash
# Comma-separated logic files a PR must leave without surviving mutants: every changed
# source file plus the source file behind every changed test. The web app shell (UI and
# DI), the entry point, the translation tables and the unit/currency catalogs stay out.
set -euo pipefail
base="$1"
# A deleted test counts too: removing it can leave its source with surviving mutants.
git diff --name-only --diff-filter=AMRD "$base"...HEAD -- src |
  while read -r f; do
    case "$f" in
      */__tests__/*.test.ts)
        src="${f/\/__tests__\//\/}"
        src="${src%.test.ts}.ts"
        [ -f "$src" ] && echo "$src"
        ;;
      *) [ -f "$f" ] && echo "$f" ;;
    esac
  done |
  grep -E '^src/.*\.ts$' |
  grep -vE '\.d\.ts$|/__tests__/|^src/main\.ts$|^src/apps/web/(ui|di)/|/translations/[a-z]{2}\.ts$|/catalogs/' |
  sort -u | paste -sd, -
