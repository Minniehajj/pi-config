# Security / redaction policy

This repository is intended to be public. It intentionally excludes local secrets and generated state, including:

- `~/.pi/agent/auth.json`
- MCP OAuth token caches (`mcp-oauth/`)
- session transcripts and run history
- context-mode SQLite databases
- npm/git install caches and `node_modules/`
- browser binaries and local extension backups

If a machine needs provider API keys or OAuth connections, configure them on that machine after restoring this repo.
