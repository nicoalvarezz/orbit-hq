# Mobile compatibility

The manifest sets `isDesktopOnly: false`. Runtime code uses the Obsidian Vault, MetadataCache, Workspace, and ItemView APIs plus browser-compatible JavaScript. It has no Node filesystem/path APIs, Electron, child process, JVM, HTTP server, CDN, or remote asset dependency. Node APIs exist only in build/install scripts.

At container widths up to 760px the dashboard uses stacked content, bottom navigation, 44px+ primary controls, safe-area padding, and no hover-only behaviour. At intermediate pane widths the desktop sidebar becomes icon-only.

## Restrictions

- Obsidian must be open for reactive updates; no background execution is claimed.
- Each device derives state from its local synchronised vault copy.
- The plugin does not implement sync.
- Build was checked statically and bundled on macOS. Obsidian desktop, iOS, Android, Windows, and Linux runtime behaviour is unverified.

## Manual checklist

1. Open/close/reopen the view and disable/re-enable the plugin.
2. Create, modify, rename, and delete a temporary Markdown note; confirm note count updates once.
3. Modify a temporary TaskForge fixture mapping; confirm attention updates.
4. Test 320px portrait and landscape widths with no horizontal overflow.
5. Test light/dark themes, dynamic type, VoiceOver/TalkBack labels, touch targets, and virtual keyboard in Settings.
6. Suspend/resume Obsidian and verify the view can reopen.

Verified devices: none. Build host only: macOS 15.6.1 arm64.
