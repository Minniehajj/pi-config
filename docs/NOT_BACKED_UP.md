# Not backed up

The following local pi state was found but deliberately omitted from the public backup:

- `auth.json` — provider credentials / API key material
- `mcp-oauth/` — OAuth tokens for MCP servers such as Figma
- `sessions/`, `run-history.jsonl`, `intercom/` — conversation and runtime state
- `mcp-cache.json`, `mcp-onboarding.json` — cache/onboarding state
- `context-mode/` — local indexed session/content databases
- `npm/`, extension `node_modules/`, `bin/` — generated installs/binaries
- `extensions/pi-browser/` and `skills/mattpocock-skills/` — third-party git checkouts; see `external-sources.json`

Run `pi update --extensions` after copying settings on a fresh machine to reinstall package resources.
