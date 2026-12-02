#!/usr/bin/env sh
# Lightweight bootstrapper for this project. Downloads Gradle 8.7 if it is not installed.
set -eu
VERSION="8.7"
if command -v gradle >/dev/null 2>&1; then
  exec gradle "$@"
fi
GRADLE_USER_HOME="${GRADLE_USER_HOME:-$HOME/.gradle}"
DIST_DIR="$GRADLE_USER_HOME/top4ik-gradle-$VERSION"
GRADLE_BIN="$DIST_DIR/gradle-$VERSION/bin/gradle"
if [ ! -x "$GRADLE_BIN" ]; then
  mkdir -p "$GRADLE_USER_HOME/top4ik-download"
  ZIP="$GRADLE_USER_HOME/top4ik-download/gradle-$VERSION-bin.zip"
  URL="https://services.gradle.org/distributions/gradle-$VERSION-bin.zip"
  echo "Gradle $VERSION не найден. Загружаю его из $URL"
  if command -v curl >/dev/null 2>&1; then
    curl -fL "$URL" -o "$ZIP"
  elif command -v wget >/dev/null 2>&1; then
    wget -O "$ZIP" "$URL"
  else
    echo "Нужен curl или wget для загрузки Gradle." >&2
    exit 1
  fi
  mkdir -p "$DIST_DIR"
  if command -v unzip >/dev/null 2>&1; then
    unzip -q -o "$ZIP" -d "$DIST_DIR"
  else
    echo "Не найдена команда unzip." >&2
    exit 1
  fi
fi
exec "$GRADLE_BIN" "$@"
