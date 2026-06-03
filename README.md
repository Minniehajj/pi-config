# pi-config

Public-safe backup of my global [pi](https://pi.dev/) configuration.

This repo contains portable configuration/resources from `~/.pi/agent`:

- `config/settings.json`
- `config/models.json`
- `config/mcp.json`
- `config/AGENTS.md`
- local extension files in `extensions/`
- local skills in `skills/`
- themes in `themes/`

Secrets, OAuth tokens, sessions, caches, generated installs, and large third-party checkouts are intentionally omitted. See `SECURITY.md`, `docs/NOT_BACKED_UP.md`, and `external-sources.json`.

## Restore on another machine

```bash
git clone https://github.com/Minniehajj/pi-config.git
cd pi-config
./install.sh
```

Then restart pi. If packages are missing, run:

```bash
pi update --extensions
```

You'll still need to authenticate provider keys/OAuth integrations locally on the new machine.

## Use as a pi package

This repo also has a `package.json` pi manifest, so the resources can be loaded with:

```bash
pi install git:github.com/Minniehajj/pi-config
```

The package install loads extensions/skills/themes, but it does **not** copy `settings.json`, `models.json`, `mcp.json`, or `AGENTS.md`; use `./install.sh` for a full config restore.
