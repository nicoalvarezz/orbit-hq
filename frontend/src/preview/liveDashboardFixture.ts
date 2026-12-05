import type { DashboardState } from "../../../plugin/src/types/dashboard";
import { emptyWealthFixture, liveWealthFixture } from "./liveWealthFixture";

export const liveDashboardFixture: DashboardState = {
  noteCount: 12,
  todayPath: "Example/Today.md",
  todayFocus: "Review the recorded project note",
  metrics: [],
  attention: [{ id: "example", title: "Example project", reason: "Due soon", score: 2, path: "Example/Project.md", kind: "project" }],
  projects: [
    { name: "Example project", path: "Example/Project.md", status: "active", area: "Work", taskCount: 2, completedTaskCount: 1, relatedNotes: [] }
  ],
  activity: [{ label: "Example project", path: "Example/Project.md", modified: 1796256000000, source: "manual" }],
  weeklyActivity: [],
  historicalAnalytics: liveWealthFixture,
  configErrors: [],
  generatedAt: 1796256000000
};
export const emptyDashboardFixture: DashboardState = {
  ...liveDashboardFixture,
  noteCount: 0,
  todayPath: null,
  todayFocus: null,
  attention: [],
  projects: [],
  activity: [],
  historicalAnalytics: emptyWealthFixture
};
