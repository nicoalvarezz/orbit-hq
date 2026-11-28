# Installation

## BRAT

Install BRAT from Obsidian's Community Plugins directory, then add `nicoalvarezz/orbit-hq` and select the latest release. Enable Orbit HQ after BRAT installs it. Repeat on each device, or use Obsidian Sync's installed-community-plugins option.

BRAT installs only the release's `main.js`, `manifest.json`, and `styles.css`. Updating through BRAT preserves the vault data that Orbit HQ reads.

## Local development

Requirements: JDK 21+, Node/npm, and the included Gradle wrapper.

```bash
npm install
npm run build
npm test
npm run typecheck
ORBIT_VAULT_PATH="/absolute/path/to/vault" npm run install:local
```

The build creates only `dist/main.js`, `dist/manifest.json`, and `dist/styles.css`. The install script copies only those files into `<vault>/.obsidian/plugins/orbit-hq/`.

In Obsidian desktop, reload the app, enable Orbit HQ under Community plugins, then use **Orbit HQ: Open Orbit HQ**. For mobile, synchronise the `orbit-hq` plugin directory using a sync method that supports Obsidian configuration files, restart Obsidian mobile, and enable it there. Obsidian Sync's plugin/config sync settings must be enabled if that is the chosen mechanism.

To update, rebuild and rerun `install:local`, then reload Obsidian. To disable, toggle the plugin off. To uninstall, disable it and manually remove only `.obsidian/plugins/orbit-hq/`. To restore, replace the three artifacts with a previously saved version. Plugin removal does not alter notes.
