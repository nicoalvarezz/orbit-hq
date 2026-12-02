# Installation

## Current status

The post-reset source/artifact mismatch was resolved on 2026-12-02. Tests, type-check, build, and artifact readback pass. Installation still requires the normal reviewed build and recovery steps below.

## Reproducible workflow after reconciliation

Requirements:

- JDK 21 or newer;
- Node.js 22 or newer;
- a reviewed Orbit HQ source tree whose tests and build pass.

```bash
npm install
npm test
npm run typecheck
npm run build
```

The expected installation artifacts are:

```text
dist/main.js
dist/manifest.json
dist/styles.css
```

Set `ORBIT_VAULT_PATH` to the intended vault and inspect `scripts/install-local.mjs` before using:

```bash
ORBIT_VAULT_PATH="/absolute/path/to/vault" npm run install:local
```

The script must copy only those three files into `.obsidian/plugins/orbit-hq/`. It must not enable the plugin, change settings, or alter unrelated plugin folders.

## Enable and open

1. In Obsidian, enable community plugins if already allowed by your vault policy.
2. Enable **Orbit HQ** under Community plugins.
3. Use the Orbit ribbon icon or **Open Orbit HQ** command.

## Mobile

Synchronize the three installation artifacts through the owner’s existing vault-sync method, enable Orbit HQ in Obsidian mobile, and follow [`MOBILE_COMPATIBILITY.md`](MOBILE_COMPATIBILITY.md). The plugin does not implement synchronization.

## Update, disable, and remove

- Update only after tests/build pass and the old three artifacts have a verified recovery copy.
- Disable Orbit HQ from Community plugins; notes remain ordinary Markdown.
- To uninstall, disable the plugin and remove only `.obsidian/plugins/orbit-hq/` after confirming the path.
- Restore a previous version by copying its verified `main.js`, `manifest.json`, and `styles.css` together. Do not mix artifact versions.

No marketplace publication is required for private installation.
