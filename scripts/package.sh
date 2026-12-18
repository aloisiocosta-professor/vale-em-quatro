#!/usr/bin/env bash
set -euo pipefail
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
version="$(node -p "require('./package.json').version")"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
out="$root/dist/releases"
mkdir -p "$out"
tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT
prefix="vale-em-quatro-v${version}"
cp docs/RELEASES.md "$tmp/LEIA-ME.md"
cp vendor/ridge/LICENSE "$tmp/LICENCA-RIDGE.txt"
cp dist/retro/expedicao-ridge-nes-mmc5.nes dist/retro/expedicao-ridge-sim6502 "$tmp/"
(cd "$tmp"; zip -q "$prefix-nes-mmc5.zip" expedicao-ridge-nes-mmc5.nes LEIA-ME.md LICENCA-RIDGE.txt)
(cd "$tmp"; zip -q "$prefix-sim6502.zip" expedicao-ridge-sim6502 LEIA-ME.md LICENCA-RIDGE.txt)
cp -a dist/site "$tmp/site"
cp docs/RELEASES.md "$tmp/site/LEIA-ME.md"
(cd "$tmp/site"; zip -qr "$tmp/$prefix-web-pwa-wasm.zip" .)
for artifact in "$tmp/$prefix-"*.zip; do
  unzip -tq "$artifact" >/dev/null
  mv -f "$artifact" "$out/"
done
(cd "$out"; sha256sum "$prefix-"*.zip > SHA256SUMS.txt; sha256sum --check SHA256SUMS.txt)
