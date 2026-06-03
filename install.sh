#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${PI_AGENT_HOME:-$HOME/.pi/agent}"

mkdir -p "$TARGET"

backup_if_exists() {
  local path="$1"
  if [ -e "$path" ] && [ ! -e "$path.pre-pi-config-backup" ]; then
    cp -R "$path" "$path.pre-pi-config-backup"
  fi
}

for file in settings.json models.json mcp.json AGENTS.md; do
  backup_if_exists "$TARGET/$file"
  cp "$ROOT/config/$file" "$TARGET/$file"
done

mkdir -p "$TARGET/extensions" "$TARGET/skills" "$TARGET/themes"
cp -R "$ROOT/extensions/." "$TARGET/extensions/"
cp -R "$ROOT/skills/." "$TARGET/skills/"
cp -R "$ROOT/themes/." "$TARGET/themes/"

cat <<'MSG'
Installed public-safe pi config.

Next steps:
  1. Restart pi.
  2. Run: pi update --extensions
  3. Re-authenticate API keys/OAuth integrations locally as needed.

Existing core config files were copied to *.pre-pi-config-backup if no backup existed.
MSG
