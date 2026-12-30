#!/bin/sh
# Baut die App und legt sie an beide Adressen: / (Hauptadresse) und /v2/ (für Home-Bildschirm-Symbole aus der Testzeit).
# Danach committen und nach main pushen; GitHub Pages veröffentlicht von dort.
set -e
cd "$(dirname "$0")/.."
npx tsc --noEmit
npx vitest run
npx vite build
for d in .. ../v2; do
  mkdir -p "$d/assets"
  rm -f "$d"/assets/index-*.js
  cp -r dist/. "$d/"
done
