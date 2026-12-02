import { ItemView, type WorkspaceLeaf } from "obsidian";
import { mount, unmount } from "svelte";
import App from "@frontend/App.svelte";
import type OrbitHqPlugin from "../main";

export const ORBIT_VIEW_TYPE = "orbit-hq-view";

export class OrbitView extends ItemView {
  private component?: Record<string, unknown>;

  constructor(leaf: WorkspaceLeaf, private readonly plugin: OrbitHqPlugin) {
    super(leaf);
    this.navigation = true;
  }

  getViewType(): string {
    return ORBIT_VIEW_TYPE;
  }

  getDisplayText(): string {
    return "Orbit HQ";
  }

  getIcon(): string {
    return "orbit";
  }

  async onOpen(): Promise<void> {
    this.contentEl.empty();
    this.contentEl.addClass("orbit-hq-host");
    this.component = mount(App, {
      target: this.contentEl,
      props: {
        dashboardStore: this.plugin.store.state,
        openPath: (path: string) => this.plugin.openPath(path),
        openSearch: () => this.plugin.openSearch(),
        openSettings: () => this.plugin.openSettings()
      }
    }) as Record<string, unknown>;
  }

  async onClose(): Promise<void> {
    if (this.component) await unmount(this.component);
    this.component = undefined;
  }
}
