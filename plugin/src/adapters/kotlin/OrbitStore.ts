import { ConfigInput, OrbitDashboard } from "@core";
import { writable, type Readable } from "svelte/store";
import type { DashboardState } from "../../types/dashboard";
import type { OrbitSettings } from "../../settings";
import { localDate } from "../obsidian/dto";

const EMPTY_STATE: DashboardState = {
  noteCount: 0,
  metrics: [],
  attention: [],
  tasks: [],
  projects: [],
  activity: [],
  weeklyActivity: [],
  historicalAnalytics: {
    series: [],
    netWorth: { points: [], summary: { observationCount: 0, totalPointCount: 0 }, windows: [] }
  },
  configErrors: [],
  generatedAt: 0
};

export class OrbitStore {
  readonly dashboard: OrbitDashboard;
  readonly state: Readable<DashboardState>;
  private readonly writableState = writable<DashboardState>(EMPTY_STATE);
  private readonly subscription: number;

  constructor(settings: OrbitSettings) {
    this.dashboard = new OrbitDashboard(toConfig(settings), localDate());
    this.state = { subscribe: this.writableState.subscribe };
    this.subscription = this.dashboard.subscribe((json) => this.writableState.set(JSON.parse(json) as DashboardState));
  }

  updateSettings(settings: OrbitSettings): void {
    this.dashboard.updateConfig(toConfig(settings));
  }

  close(): void {
    this.dashboard.unsubscribe(this.subscription);
    this.dashboard.close();
  }
}

function toConfig(settings: OrbitSettings): ConfigInput {
  return new ConfigInput(
    settings.dailyFolder,
    settings.projectFolder,
    settings.taskFile,
    settings.inboxFolders,
    settings.excludedFolders,
    settings.agentLogFolders,
    settings.overdueWeight,
    settings.dueTodayWeight,
    settings.inboxWeight
  );
}
