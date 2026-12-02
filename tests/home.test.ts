import { beforeAll, describe, expect, it } from "vitest";
import { build } from "esbuild";
import { compile } from "svelte/compiler";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import type { DashboardState } from "../plugin/src/types/dashboard";

let show: (state: DashboardState) => string;
beforeAll(async () => {
  const result = await build({
    stdin: { contents: `import { render } from 'svelte/server'; import { readable } from 'svelte/store';
      import App from './frontend/src/App.svelte';
      export const show = (state) => render(App, { props: { dashboardStore: readable(state), openPath() {}, openSearch() {}, openSettings() {} } }).body;`, resolveDir: process.cwd() },
    bundle: true, write: false, platform: "node", format: "cjs", conditions: ["node"],
    plugins: [{ name: "svelte-ssr", setup(builder) {
      builder.onLoad({ filter: /\.svelte$/ }, ({ path }) => ({ contents: compile(readFileSync(path, "utf8"), { filename: path, generate: "server" }).js.code, loader: "js" }));
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ contents: "export const setIcon = () => {};" }));
    } }]
  });
  const module = { exports: {} as { show: typeof show } };
  runInNewContext(result.outputFiles[0].text, { module, exports: module.exports, require: createRequire(import.meta.url), console });
  show = module.exports.show;
});

const empty: DashboardState = {
  noteCount: 0, metrics: [{ id: "open-tasks", label: "Open tasks", value: null, description: "TaskForge.md unavailable" }],
  attention: [], projects: [], activity: [], weeklyActivity: [],
  historicalAnalytics: { series: [], netWorth: { points: [], summary: { observationCount: 0, totalPointCount: 0 }, windows: [] } },
  configErrors: [], generatedAt: 0
};

describe("Home presents observed data honestly", () => {
  it("labels unavailable metrics Unknown instead of an empty number", () => {
    expect(show(empty)).toContain("Unknown");
  });
  it("shows actionable source diagnostics without hiding the dashboard", () => {
    const html = show({ ...empty, dataIssues: [{ path: "Projects/Plan.md", field: "due_date", message: "Invalid project deadline" }] } as DashboardState);
    expect(html).toContain("Invalid project deadline");
    expect(html).toContain("Projects/Plan.md");
    expect(html).toContain("Unknown");
  });
  it("does not present a project without recorded tasks as complete", () => {
    const html = show({ ...empty, projects: [{ name: "Plan", path: "Projects/Plan.md", status: "active", taskCount: 0, completedTaskCount: 0, taskCompletion: null, relatedNotes: [] }] } as DashboardState);
    expect(html).toContain("No recorded tasks");
    expect(html).not.toContain("100%");
  });
});
