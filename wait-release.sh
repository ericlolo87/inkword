#!/usr/bin/env bash
set -uo pipefail
REPO=ericlolo87/inkword
TAG=${1:-$(gh api repos/$REPO/releases/latest -q .tag_name)}
echo "waiting $TAG"
for i in $(seq 1 60); do
  N=$(gh release view "$TAG" -R "$REPO" --json assets -q '.assets|length' 2>/dev/null || echo 0)
  echo "[$i] assets=$N"
  if [ "$N" -ge 4 ]; then echo "== BUILD OK =="; gh release view "$TAG" -R "$REPO" --json assets -q '.assets[].name'; exit 0; fi
  sleep 10
done
echo "逾時，檢查 CI"; exit 1
