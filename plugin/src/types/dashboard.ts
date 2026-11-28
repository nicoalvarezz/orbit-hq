export interface Metric {
  id: string;
  label: string;
  value: number;
  description: string;
}

export interface AttentionItem {
  id: string;
  title: string;
  reason: string;
  score: number;
  path: string;
  kind: string;
}

export interface TaskItem {
  text: string;
  dueDate?: string | null;
  scheduledDate?: string | null;
  sourcePath: string;
}

export interface ProjectItem {
  name: string;
  path: string;
  status: string;
  dueDate?: string | null;
  area?: string | null;
}

export interface ActivityItem {
  label: string;
  path: string;
  modified: number;
  source: string;
}

export interface DashboardState {
  noteCount: number;
  todayPath?: string | null;
  todayFocus?: string | null;
  metrics: Metric[];
  attention: AttentionItem[];
  tasks: TaskItem[];
  projects: ProjectItem[];
  activity: ActivityItem[];
  weeklyActivity: Array<{ date: string; count: number }>;
  configErrors: Array<{ field: string; message: string }>;
  generatedAt: number;
}
