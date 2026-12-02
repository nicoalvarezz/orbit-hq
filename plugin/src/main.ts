import { Plugin, TFile } from "obsidian";
import { OrbitStore } from "./adapters/kotlin/OrbitStore";
import { VaultIndexAdapter } from "./adapters/obsidian/VaultIndexAdapter";
import { DEFAULT_SETTINGS, OrbitSettingTab, type OrbitSettings } from "./settings";
import { ORBIT_VIEW_TYPE, OrbitView } from "./views/OrbitView";
import "../../frontend/src/styles/orbit.css";

export default class OrbitHqPlugin extends Plugin {
  settings: OrbitSettings = DEFAULT_SETTINGS;
  store!: OrbitStore;
  private index?: VaultIndexAdapter;
  private refreshTimer?: number;

  async onload(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData() as Partial<OrbitSettings> | null) };
    this.store = new OrbitStore(this.settings);
    this.registerView(ORBIT_VIEW_TYPE, (leaf) => new OrbitView(leaf, this));
    this.addRibbonIcon("orbit", "Open Orbit HQ", () => void this.activateView());
    this.addCommand({ id: "open-orbit-hq", name: "Open Orbit HQ", callback: () => void this.activateView() });
    this.addSettingTab(new OrbitSettingTab(this.app, this));

    this.index = new VaultIndexAdapter(this.app, () => this.settings, this.store.dashboard);
    await this.index.start();
  }

  onunload(): void {
    if (this.refreshTimer !== undefined) window.clearTimeout(this.refreshTimer);
    this.index?.dispose();
    this.store?.close();
    this.app.workspace.detachLeavesOfType(ORBIT_VIEW_TYPE);
  }

  async persistSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.store.updateSettings(this.settings);
    if (this.refreshTimer !== undefined) window.clearTimeout(this.refreshTimer);
    this.refreshTimer = window.setTimeout(() => {
      this.refreshTimer = undefined;
      void this.index?.refresh();
    }, 250);
  }

  async activateView(): Promise<void> {
    let leaf = this.app.workspace.getLeavesOfType(ORBIT_VIEW_TYPE)[0];
    if (!leaf) {
      leaf = this.app.workspace.getLeaf("tab");
      await leaf.setViewState({ type: ORBIT_VIEW_TYPE, active: true });
    }
    await this.app.workspace.revealLeaf(leaf);
  }

  async openPath(path: string): Promise<void> {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (file instanceof TFile) await this.app.workspace.getLeaf(false).openFile(file);
  }

  openSearch(): void {
    this.executeCommand("global-search:open");
  }

  openSettings(): void {
    this.executeCommand("app:open-settings");
  }

  private executeCommand(id: string): void {
    const commandApp = this.app as typeof this.app & {
      commands: { executeCommandById(id: string): boolean };
    };
    commandApp.commands.executeCommandById(id);
  }
}
