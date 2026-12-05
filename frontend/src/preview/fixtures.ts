import type { HomeDashboardModel } from "../screens/home/HomeDashboardScreen.svelte";
import type { ProjectPortfolioModel } from "../screens/projects/ProjectPortfolioScreen.svelte";

export const FIXED_NOW = "2026-12-01T08:00:00.000Z";

export const homeDashboardFixture: HomeDashboardModel = {
  date: "Tuesday, 1 December",
  metrics: [
    { label: "Due today", value: 5 },
    { label: "Needs attention", value: 3 },
    { label: "Active projects", value: 4 }
  ],
  priorities: [
    { id: "reactive-api", label: "Complete reactive API investigation" },
    { id: "orbit-ui", label: "Continue Orbit HQ implementation" },
    { id: "workout", label: "Complete scheduled workout" }
  ],
  attention: [
    { id: "orbit-blocker", label: "Orbit HQ has an unresolved blocker", domain: "Projects", icon: "folder" },
    { id: "finance-review", label: "Monthly finance review is due", domain: "Finance", icon: "wallet" },
    { id: "food-expiry", label: "Three ingredients expire soon", domain: "Food", icon: "utensils" },
    { id: "agent-failure", label: "One workflow failed", domain: "Agents", icon: "bot" }
  ],
  domains: [
    { id: "work", title: "Work", detail: "2 actions", icon: "briefcase" },
    { id: "learning", title: "Learning", detail: "Continue study", icon: "graduation" },
    { id: "training", title: "Training", detail: "Workout day", icon: "dumbbell" },
    { id: "finance", title: "Finance", detail: "Review due", icon: "wallet" },
    { id: "food", title: "Food", detail: "8 groceries", icon: "utensils" },
    { id: "personal", title: "Personal", detail: "1 upcoming event", icon: "compass" }
  ],
  briefing: "Your main focus is the reactive API investigation. The Orbit HQ project requires a technical decision before proceeding. You have a scheduled training session and your monthly finance review is outstanding.",
  briefingMeta: "Example persisted agent briefing · Generated at 08:00"
};

export const projectPortfolioFixture: ProjectPortfolioModel = {
  summary: [
    { label: "Active", value: 4 },
    { label: "Planning", value: 2 },
    { label: "Blocked", value: 1 },
    { label: "Completed", value: 8 }
  ],
  projects: [
    {
      id: "orbit-hq",
      title: "Orbit HQ",
      description: "Personal operating system",
      status: "In progress",
      statusTone: "accent",
      icon: "orbit",
      completed: 5,
      total: 12,
      area: "Personal",
      nextAction: "Validate Kotlin/JS bridge"
    },
    {
      id: "rust-search",
      title: "Rust Search Engine",
      description: "Search and indexing engine",
      status: "Planning",
      statusTone: "warning",
      icon: "database",
      completed: 1,
      total: 8,
      area: "Learning",
      nextAction: "Define index format"
    },
    {
      id: "ai-chatbot",
      title: "AI Chatbot",
      description: "Reactive streaming architecture",
      status: "In progress",
      statusTone: "accent",
      icon: "bot",
      completed: 7,
      total: 10,
      area: "Work",
      nextAction: "Review SSE handling"
    },
    {
      id: "rome-trip",
      title: "Rome Trip",
      description: "Family travel planning",
      status: "Blocked",
      statusTone: "danger",
      icon: "plane",
      completed: 3,
      total: 6,
      area: "Personal",
      nextAction: "Confirm travel dates"
    }
  ]
};
