#!/usr/bin/env bash
set -euo pipefail

# Собираем ZIP из содержимого site/, не включая саму папку site.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
ZIP_FILE="$DIST_DIR/shield.zip"

command -v zip >/dev/null 2>&1 || {
  echo "Ошибка: утилита zip не установлена."
  exit 1
}

mkdir -p "$DIST_DIR"
rm -f "$ZIP_FILE"

(
  cd "$ROOT_DIR/site"
  zip -r "$ZIP_FILE" .
)

# Проверяем, что index.html находится в корне архива.
if ! unzip -Z1 "$ZIP_FILE" | grep -qx "index.html"; then
  echo "Ошибка: index.html не найден в корне ZIP."
  exit 1
fi

echo "Сборка готова: $ZIP_FILE"
unzip -l "$ZIP_FILE"
