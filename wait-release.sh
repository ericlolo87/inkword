#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
RID="${1:-$(gh run list --limit 1 --json databaseId -q '.[0].databaseId')}"
echo "watching run=$RID"
for i in $(seq 1 60); do
  S=$(gh run view "$RID" --json status,conclusion -q '.status+" "+(.conclusion//"-")')
  echo "[$i] $S"
  case "$S" in
    completed*success*)
      echo "== BUILD OK =="
      gh release view v1.1.0 --json assets -q '.assets[].name'
      echo "下一步：./install-release.sh 下載並實機安裝"
      exit 0;;
    completed*)
      echo "== BUILD FAILED =="
      gh run view "$RID" --log-failed | tail -80
      exit 1;;
  esac
  sleep 20
done
echo "仍在執行中，稍後再跑 ./wait-release.sh"
