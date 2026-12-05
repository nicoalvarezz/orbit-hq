import type { DashboardState, ProjectItem } from "../../../plugin/src/types/dashboard";
import type { HomeDashboardModel } from "./home/HomeDashboardScreen.svelte";
import type { ProjectPortfolioModel } from "./projects/ProjectPortfolioScreen.svelte";

const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" });

export function homeModel(data: DashboardState): HomeDashboardModel {
  return {
    date: dateFormat.format(new Date(data.generatedAt)),
    metrics: [
      data.metrics.find((metric) => metric.id === "open-tasks"),
      { id: "attention", label: "Needs attention", value: data.attention.length },
      data.metrics.find((metric) => metric.id === "projects")
    ].filter((metric): metric is NonNullable<typeof metric> => metric != null)
      .map((metric) => ({ label: metric.label, value: metric.value ?? "Unknown" })),
    additionalMetrics: data.metrics.filter((metric) => !["open-tasks", "projects"].includes(metric.id))
      .map((metric) => ({ label: metric.label, value: metric.value ?? "Unknown" })),
    priorities: [],
    attention: data.attention.slice(0, 6).map((item) => ({
      id: item.path,
      label: `${item.title} · ${item.reason}`,
      domain: item.kind,
      icon: "zap"
    })),
    domains: [
      { id: "projects", title: "Projects", detail: `${data.projects.length} recorded`, icon: "folder" },
      { id: "wealth", title: "Wealth", detail: "Recorded finance history", icon: "wallet" },
      { id: "analytics", title: "Analytics", detail: "Vault history", icon: "database" }
    ],
    focus: data.todayFocus ?? undefined,
    focusAction: Boolean(data.todayPath),
    weeklyActivity: data.weeklyActivity,
    briefing: "",
    briefingMeta: ""
  };
}

function projectStatus(project: ProjectItem): { label: string; tone: "accent" | "warning" | "success" | "danger" } {
  if (project.status === "active") return { label: "In progress", tone: "accent" };
  if (project.status === "paused") return { label: "Paused", tone: "warning" };
  if (project.status === "completed") return { label: "Completed", tone: "success" };
  return { label: project.status || "Unknown", tone: "warning" };
}

export function portfolioModel(data: DashboardState): ProjectPortfolioModel {
  return {
    summary: [
      { label: "Active", value: data.projects.filter((project) => project.status === "active").length },
      { label: "Paused", value: data.projects.filter((project) => project.status === "paused").length },
      { label: "Completed", value: data.projects.filter((project) => project.status === "completed").length },
      { label: "Other", value: data.projects.filter((project) => !["active", "paused", "completed"].includes(project.status)).length }
    ],
    projects: data.projects.map((project) => ({
      id: project.path,
      title: project.name,
      description: project.dueDate ? `Due ${project.dueDate}` : "Project note",
      status: projectStatus(project).label,
      statusTone: projectStatus(project).tone,
      icon: "folder",
      completed: project.completedTaskCount,
      total: project.taskCount,
      area: project.area || "No area recorded",
      relatedNotes: project.relatedNotes
    }))
  };
}
