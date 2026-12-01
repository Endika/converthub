#!/usr/bin/env bash
# Comma-separated logic files a PR must leave without surviving mutants: every changed
# source file plus the source file behind every changed test. The web app shell (UI and
# DI), the entry point, the translation tables and the unit/currency catalogs stay out.
set -euo pipefail
base="$1"
# A deleted test counts too: removing it can leave its source with surviving mutants.
# A moved test does not: relocating it changes nothing about what it kills.
git diff --name-only --find-renames --diff-filter=AMD "$base"...HEAD -- src tests |
  while read -r f; do
    case "$f" in
      tests/*.test.ts)
        src="src/${f#tests/}"
        src="${src%.test.ts}.ts"
        [ -f "$src" ] && echo "$src"
        ;;
      *) [ -f "$f" ] && echo "$f" ;;
    esac
  done |
  grep -E '^src/.*\.ts$' |
  grep -vE '\.d\.ts$|^src/main\.ts$|^src/apps/web/(ui|di)/|/translations/[a-z]{2}\.ts$|/catalogs/|^src/shared-infrastructure/logging/' |
  sort -u | paste -sd, -
