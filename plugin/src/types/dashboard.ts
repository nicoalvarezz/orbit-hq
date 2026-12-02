export interface Metric {
  id: string;
  label: string;
  value: number | null;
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

export interface ProjectItem {
  name: string;
  path: string;
  status: string;
  dueDate?: string | null;
  area?: string | null;
  taskCount: number;
  completedTaskCount: number;
  taskCompletion?: number | null;
  relatedNotes: string[];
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
  projects: ProjectItem[];
  activity: ActivityItem[];
  weeklyActivity: Array<{ date: string; count: number }>;
  historicalAnalytics: HistoricalAnalyticsState;
  configErrors: Array<{ field: string; message: string }>;
  dataIssues?: Array<{ path: string; field: string; message: string }>;
  generatedAt: number;
}

export interface HistoricalSummary {
  observationCount: number;
  totalPointCount: number;
  latestValue?: number | null;
  latestDate?: string | null;
  previousValue?: number | null;
  absoluteChange?: number | null;
  percentageChange?: number | null;
  average?: number | null;
  total?: number | null;
  minimum?: number | null;
  maximum?: number | null;
  sevenDayAverage?: number | null;
}

export interface HistoricalPoint {
  date: string;
  value?: number | null;
  path?: string | null;
}

export interface HistoricalSeries {
  id: string;
  label: string;
  unit: string;
  group: string;
  kind: "SNAPSHOT" | "DAILY_TOTAL" | "MEASUREMENT";
  points: HistoricalPoint[];
  summary: HistoricalSummary;
  windows: Array<{ days: number; summary: HistoricalSummary }>;
}

export interface HistoricalAnalyticsState {
  windowStart?: string | null;
  windowEnd?: string | null;
  series: HistoricalSeries[];
  netWorth: {
    points: Array<{
      date: string;
      bankBalanceEur?: number | null;
      investmentsEur?: number | null;
      pensionsEur?: number | null;
      netWorthEur?: number | null;
      complete: boolean;
      path?: string | null;
    }>;
    summary: HistoricalSummary;
    windows: Array<{ days: number; summary: HistoricalSummary }>;
  };
}
