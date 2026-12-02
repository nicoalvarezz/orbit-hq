import { ConfigInput, OrbitDashboard } from "@core";
import { writable, type Readable } from "svelte/store";
import type { DashboardState } from "../../types/dashboard";
import type { OrbitSettings } from "../../settings";
import { localDate } from "../obsidian/dto";

const EMPTY_STATE: DashboardState = {
  noteCount: 0,
  metrics: [],
  attention: [],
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
  private rolloverTimer?: number;

  constructor(settings: OrbitSettings) {
    this.dashboard = new OrbitDashboard(toConfig(settings), localDate());
    this.state = { subscribe: this.writableState.subscribe };
    this.subscription = this.dashboard.subscribe((json) => this.writableState.set(JSON.parse(json) as DashboardState));
    this.scheduleDateRollover();
  }

  updateSettings(settings: OrbitSettings): void {
    this.dashboard.updateConfig(toConfig(settings));
  }

  close(): void {
    if (this.rolloverTimer !== undefined) window.clearTimeout(this.rolloverTimer);
    this.dashboard.unsubscribe(this.subscription);
    this.dashboard.close();
  }

  private scheduleDateRollover(): void {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    this.rolloverTimer = window.setTimeout(() => {
      this.dashboard.updateDate(localDate());
      this.scheduleDateRollover();
    }, Math.max(1000, next.getTime() - now.getTime()));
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
