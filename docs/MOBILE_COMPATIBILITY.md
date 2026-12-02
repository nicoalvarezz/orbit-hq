# Mobile compatibility

Status: designed for mobile, not yet verified on a physical phone.

## Supported approach

- `manifest.json` sets `isDesktopOnly` to `false`.
- Runtime note access uses Obsidian `Vault` and `MetadataCache`.
- Kotlin targets browser-compatible JavaScript.
- The UI uses container queries, stacked mobile sections, bottom navigation, 44px essential targets, and safe-area padding.
- Required assets are bundled locally.
- Core behavior does not require a backend, network, JVM, local server, or another device.

## Dependency/runtime audit

Runtime source must not import Node `fs`/`path`, Electron, child processes, JVM libraries, or remote assets. Development scripts may use Node but are not bundled. The reconciled production bundle contains only the external Obsidian runtime import and no fetch, XHR, WebSocket, dynamic import, Node filesystem, Electron, child-process, or remote-asset runtime.

## Known restrictions

- Obsidian mobile cannot run the plugin while the app is closed.
- Each device derives state from its local synchronized vault copy.
- Sync may deliver duplicate or reordered metadata/file events.
- Local Mac `file://` documentation and Downloads-linked PDFs are not portable to iOS.
- Local-date rollover is scheduled just after midnight and tested through the Kotlin bridge; device suspend/resume behavior still needs physical verification.
- Physical-device memory, suspend/resume, virtual-keyboard, safe-area, and orientation behavior are unverified.

## Manual checklist

- [ ] iOS portrait and landscape
- [ ] Android portrait and landscape
- [ ] dark and light Obsidian themes
- [ ] no horizontal overflow at 320–430px
- [ ] bottom navigation above safe area
- [ ] essential controls at least 44px
- [ ] charts scroll the page without trapping touch
- [ ] open source notes and global search
- [ ] offline reopen
- [ ] create/change/delete/rename reactive updates
- [ ] midnight rollover and settings-triggered reindex after device wake
- [ ] suspend/resume and plugin disable/enable
- [ ] sync event bursts
- [ ] memory use after repeated view open/close
- [ ] native Bases, Tasks, Templater, and Excalidraw regression

## Verification record

No desktop or mobile runtime session was launched during Phase 0. No device is currently verified.
