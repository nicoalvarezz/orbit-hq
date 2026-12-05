import type { ReferenceScreenModel } from "../screens/referenceModels";

export const referenceScreens: Record<string, ReferenceScreenModel> = {
  "project-details": {
    id: "project-details", title: "Orbit HQ", icon: "orbit", subtitle: "Local-first personal operating system",
    meta: "In progress   ·   High priority   ·   Personal project   ·   Updated today",
    tabs: ["Overview", "Tasks", "Roadmap", "Notes", "Decisions", "Activity"],
    metrics: [{ label: "Tasks completed", value: "5/12" }, { label: "Milestones", value: "1/4" }, { label: "Blockers", value: "1" }],
    blocks: [
      { kind: "text", title: "Project objective", body: "Build a native, reactive Obsidian command centre that works offline on Mac and mobile.", foot: "Definition of done\nWorking plugin, real vault data, verified mobile compatibility and reproducible installation." },
      { kind: "checklist", title: "Next actions", icon: "zap", rows: [
        { label: "Validate Kotlin/JS compilation" }, { label: "Implement reactive state bridge" }, { label: "Create mobile layout proof of concept" }
      ] },
      { kind: "text", title: "Current blocker", icon: "circle", tone: "danger", body: "Mobile runtime interoperability has not been verified." }
    ]
  },
  "engineering-hq": {
    id: "engineering-hq", title: "Engineering HQ", icon: "briefcase", subtitle: "Projects · Impact · Decisions · Growth", meta: "This quarter",
    metrics: [{ label: "Active initiatives", value: "3" }, { label: "Accomplishments", value: "8" }, { label: "Decisions recorded", value: "12" }],
    blocks: [
      { kind: "text", title: "Engineering impact", icon: "arrow-right", tone: "success", body: "27× faster\nDatabase query optimisation\nPerformance improvement · Verified with EXPLAIN ANALYZE", foot: "Impact area                                    Database performance" },
      { kind: "rows", title: "Current focus", rows: [{ label: "AI chatbot architecture", detail: "Reactive APIs and streaming" }, { label: "Technical discovery", detail: "Spring WebFlux" }] },
      { kind: "rows", title: "Growth areas", rows: ["System design", "Database internals", "Technical ownership", "Communication"].map(label => ({ label, icon: "arrow-right" })) },
      { kind: "rows", title: "Performance review evidence", icon: "clipboard", rows: [
        { label: "Database performance investigation", value: "Impact" },
        { label: "Technical architecture proposal", value: "Ownership" },
        { label: "Engineering knowledge sharing", value: "Collaboration" }
      ] }
    ]
  },
  "knowledge-library": {
    id: "knowledge-library", title: "Knowledge library", icon: "library",
    metrics: [{ label: "Notes", value: "284" }, { label: "Resources", value: "76" }, { label: "To process", value: "12" }],
    blocks: [
      { kind: "rows", title: "Explore topics", rows: [
        { label: "Databases", detail: "42 notes", icon: "database" }, { label: "Distributed systems", detail: "28 notes", icon: "grid" },
        { label: "Programming", detail: "64 notes", icon: "code" }, { label: "Artificial intelligence", detail: "31 notes", icon: "bot" },
        { label: "Infrastructure", detail: "19 notes", icon: "columns" }, { label: "Personal development", detail: "23 notes", icon: "library" }
      ] },
      { kind: "rows", title: "Rediscover your knowledge", rows: [
        { label: "Bloom filters", detail: "Related to Rust Search Engine", icon: "library" },
        { label: "Query execution plans", detail: "Related to database optimisation", icon: "library" },
        { label: "Backpressure", detail: "Related to reactive APIs", icon: "library" }
      ] }
    ]
  },
  "learning-studio": {
    id: "learning-studio", title: "Learning studio", icon: "graduation",
    metrics: [{ label: "Active paths", value: "3" }, { label: "Study sessions", value: "12" }, { label: "Concepts studied", value: "18" }],
    blocks: [
      { kind: "progress", title: "Continue learning", rows: [
        { label: "Reactive Kotlin & Spring", value: "4/10 topics", progress: 40, detail: "Next: Backpressure and Flow operators" },
        { label: "Database internals", value: "6/15 topics", progress: 40, detail: "Next: LSM trees and compaction" },
        { label: "Rust", value: "3/12 topics", progress: 25, detail: "Next: Ownership and borrowing" }
      ] },
      { kind: "rows", title: "Knowledge review", icon: "brain", tone: "warning", rows: [
        { label: "Bloom filter false-positive probability" }, { label: "Coroutine structured concurrency" }, { label: "B-tree page splitting" }
      ] }
    ]
  },
  "fitness-lab": {
    id: "fitness-lab", title: "Fitness Lab", icon: "dumbbell", meta: "Last 30 days",
    metrics: [{ label: "Body weight", value: "81.8 kg" }, { label: "Workouts", value: "11" }, { label: "Avg. daily steps", value: "7,800" }],
    blocks: [
      { kind: "chart", title: "Body weight trend", subtitle: "30 days", values: [82.2, 82.1, 82.5, 81.7, 82, 81.4, 81.7, 81.1, 81.8, 81.2, 81, 81.7, 81.2, 80.8, 81.3, 80.7, 81], foot: "Daily measurements and smoothed trend · Illustrative data" },
      { kind: "habits", title: "Weekly training consistency", rows: [{ label: "3 / 3", days: [true, false, true, false, true, false, false] }] },
      { kind: "rows", title: "Exercise progression", rows: [
        { label: "Lat pulldown", value: "65 kg  +5 kg" }, { label: "Incline chest press", value: "55 kg  +5 kg" }, { label: "Bulgarian split squat", value: "24 kg  +2 kg" }
      ] }
    ]
  },
  "wealth-hq": {
    id: "wealth-hq", title: "Wealth HQ", icon: "wallet", meta: "Monthly overview",
    blocks: [
      { kind: "chart", title: "Tracked net worth", subtitle: "€24,850   ·   +€620 this month", tone: "success", area: true, values: [8, 12, 10, 20, 19, 23, 20, 28, 27, 32, 30, 36, 38] },
      { kind: "progress", title: "Monthly budget", rows: [
        { label: "Housing", value: "€1050 / €1100", progress: 95, tone: "warning" },
        { label: "Groceries", value: "€320 / €400", progress: 80 },
        { label: "Transport", value: "€120 / €180", progress: 67 },
        { label: "Entertainment", value: "€185 / €200", progress: 93, tone: "warning" }
      ] },
      { kind: "progress", title: "Financial goals", rows: [
        { label: "Emergency fund", value: "75%", progress: 75, tone: "success" },
        { label: "Travel fund", value: "42%", progress: 42, tone: "success" },
        { label: "Long-term investments", value: "60%", progress: 60, tone: "success" }
      ] }
    ],
    metrics: [{ label: "Income", value: "€3,800" }, { label: "Expenses", value: "€2,560" }, { label: "Saved", value: "€1,240" }]
  },
  "household-hq": {
    id: "household-hq", title: "Household HQ", icon: "utensils",
    metrics: [{ label: "Meals planned", value: "5" }, { label: "Shopping items", value: "8" }, { label: "Expiring soon", value: "3" }],
    blocks: [
      { kind: "rows", title: "This week’s meal plan", rows: [
        { label: "Monday", value: "Chicken and rice" }, { label: "Tuesday", value: "Salmon with potatoes" },
        { label: "Wednesday", value: "Pasta bolognese" }, { label: "Thursday", value: "Chicken fajitas" }, { label: "Friday", value: "Homemade pizza" }
      ] },
      { kind: "checklist", title: "Shopping list", icon: "utensils", rows: [
        { label: "Chicken breast" }, { label: "Eggs" }, { label: "Greek yogurt", value: "checked" },
        { label: "Tomatoes" }, { label: "Rice", value: "checked" }
      ] },
      { kind: "rows", title: "Use soon", icon: "circle", tone: "warning", rows: [
        { label: "Spinach", detail: "Tomorrow" }, { label: "Chicken", detail: "2 days" }, { label: "Milk", detail: "3 days" }
      ] }
    ]
  },
  "life-hq": {
    id: "life-hq", title: "Life HQ", icon: "compass",
    blocks: [
      { kind: "events", title: "Upcoming events", rows: [
        { day: "04", month: "DEC", label: "Office Christmas party" },
        { day: "15", month: "DEC", label: "Home administration review" },
        { day: "01", month: "JAN", label: "Annual planning" }
      ] },
      { kind: "rows", title: "Life goals", icon: "target", rows: ["Career development", "Financial independence", "Improve physique", "Travel with family"].map(label => ({ label })) },
      { kind: "rows", title: "Home admin", icon: "home", rows: ["Gas meter readings", "Apartment improvements", "Management follow-ups"].map(label => ({ label })) },
      { kind: "habits", title: "Weekly habits", rows: [
        { label: "Morning walk", days: [true, true, true, true, false, true, false] },
        { label: "Reading", days: [true, true, false, true, false, true, false] },
        { label: "Daily journal", days: [true, true, true, true, true, false, false] }
      ] }
    ]
  },
  "agent-operations": {
    id: "agent-operations", title: "Agent operations", icon: "bot", meta: "Last 7 days",
    metrics: [{ label: "Total runs", value: "48" }, { label: "Successful", value: "44" }, { label: "Failed", value: "4" }, { label: "Recorded cost", value: "€1.82" }],
    blocks: [
      { kind: "rows", title: "Registered agents", rows: [
        { label: "Orbit", detail: "Personal assistant", icon: "bot", value: "Last run 08:00" },
        { label: "OpenCode", detail: "Development agent", icon: "bot", value: "Last run 12:45" },
        { label: "Hermes", detail: "Workflow runner", icon: "bot", value: "Last run 09:30" }
      ] },
      { kind: "rows", title: "Workflow executions", rows: [
        { label: "Daily briefing", value: "08:00", icon: "check" },
        { label: "Inbox processing", value: "09:30", icon: "check" },
        { label: "Resource classification", value: "10:15", icon: "circle" },
        { label: "Project review", value: "12:45", icon: "check" }
      ] },
      { kind: "text", title: "Requires attention", icon: "circle", tone: "warning", body: "Resource classification failed.\nReview execution log and input data." }
    ]
  }
};
