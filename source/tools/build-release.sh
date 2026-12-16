#!/bin/sh
# Builds the itch.io zip: index.html at the top with js/ beside it. Shell version of build-release.ps1.
# Usage, from the repository root: sh source/tools/build-release.sh source release/deepdelve-itch.zip
set -e
src=$1; out=$(realpath -m "$2")
mkdir -p "$(dirname "$out")"; rm -f "$out"
grep -q "TEST_NS=window.TEST_NS||'site'" "$src/js/net/ns.js" && { echo "ns.js has the test-site line: remove it for itch.io"; exit 1; }
(cd "$src" && zip -q -r -X "$out" index.html js)
echo "Built $out ($(du -k "$out" | cut -f1) KB)"
