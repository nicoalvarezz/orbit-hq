import { App, PluginSettingTab, Setting } from "obsidian";
import type OrbitHqPlugin from "./main";

export interface OrbitSettings {
  schemaVersion: 1;
  dailyFolder: string;
  projectFolder: string;
  taskFile: string;
  inboxFolders: string[];
  excludedFolders: string[];
  agentLogFolders: string[];
  overdueWeight: number;
  dueTodayWeight: number;
  inboxWeight: number;
}

export const DEFAULT_SETTINGS: OrbitSettings = {
  schemaVersion: 1,
  dailyFolder: "00 Human/10 Daily Notes",
  projectFolder: "00 Human/30 Projects",
  taskFile: "TaskForge.md",
  inboxFolders: [],
  excludedFolders: [".obsidian", ".opencode"],
  agentLogFolders: ["Machine/Outputs", "Machine/Workflows"],
  overdueWeight: 80,
  dueTodayWeight: 60,
  inboxWeight: 35
};

const splitPaths = (value: string): string[] => value.split("\n").map((path) => path.trim()).filter(Boolean);

export class OrbitSettingTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: OrbitHqPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Orbit HQ" });
    containerEl.createEl("p", {
      text: "Mappings are stored in Orbit HQ's plugin data. They change dashboard interpretation only; no notes are migrated."
    });
    this.pathSetting("Daily notes folder", "Vault-relative folder containing YYYY-MM-DD daily notes.", "dailyFolder");
    this.pathSetting("Projects folder", "Vault-relative project root.", "projectFolder");
    this.pathSetting("Task file", "Vault-relative Markdown task source.", "taskFile");
    this.listSetting("Inbox folders", "One vault-relative folder per line. resource_status: inbox is also recognised.", "inboxFolders");
    this.listSetting("Excluded folders", "One vault-relative folder per line.", "excludedFolders");
    this.listSetting("Agent log folders", "Machine folders whose recent files are labelled as agent activity.", "agentLogFolders");
    this.weightSetting("Overdue score", "Attention score for overdue work.", "overdueWeight");
    this.weightSetting("Due-today score", "Attention score for work due or scheduled today.", "dueTodayWeight");
    this.weightSetting("Inbox score", "Attention score for unprocessed inbox notes.", "inboxWeight");
  }

  private pathSetting(name: string, description: string, key: "dailyFolder" | "projectFolder" | "taskFile"): void {
    new Setting(this.containerEl).setName(name).setDesc(description).addText((text) =>
      text.setValue(this.plugin.settings[key]).onChange(async (value) => {
        this.plugin.settings[key] = value.trim();
        await this.plugin.persistSettings();
      })
    );
  }

  private listSetting(name: string, description: string, key: "inboxFolders" | "excludedFolders" | "agentLogFolders"): void {
    new Setting(this.containerEl).setName(name).setDesc(description).addTextArea((text) =>
      text.setValue(this.plugin.settings[key].join("\n")).onChange(async (value) => {
        this.plugin.settings[key] = splitPaths(value);
        await this.plugin.persistSettings();
      })
    );
  }

  private weightSetting(name: string, description: string, key: "overdueWeight" | "dueTodayWeight" | "inboxWeight"): void {
    new Setting(this.containerEl).setName(name).setDesc(description).addSlider((slider) =>
      slider.setLimits(0, 100, 5).setDynamicTooltip().setValue(this.plugin.settings[key]).onChange(async (value) => {
        this.plugin.settings[key] = value;
        await this.plugin.persistSettings();
      })
    );
  }
}
