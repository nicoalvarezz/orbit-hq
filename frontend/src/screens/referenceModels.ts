import type { OrbitIconName } from "../lib/orbit-ui/icons/icons";

type Row = { label: string; detail?: string; icon?: OrbitIconName; value?: string };
export type ReferenceBlock =
  | { kind: "text"; title: string; body: string; foot?: string; icon?: OrbitIconName; tone?: "accent" | "success" | "warning" | "danger" }
  | { kind: "rows"; title: string; rows: Row[]; icon?: OrbitIconName; tone?: "accent" | "success" | "warning" | "danger" }
  | { kind: "progress"; title: string; rows: Array<Row & { progress: number; tone?: "accent" | "success" | "warning" | "danger" }>; icon?: OrbitIconName }
  | { kind: "chart"; title: string; values: number[]; subtitle?: string; area?: boolean; tone?: "accent" | "success"; foot?: string }
  | { kind: "checklist"; title: string; rows: Row[]; icon?: OrbitIconName }
  | { kind: "habits"; title: string; rows: Array<{ label: string; days: boolean[] }> }
  | { kind: "events"; title: string; rows: Array<{ day: string; month: string; label: string }> };

export interface ReferenceScreenModel {
  id: string;
  title: string;
  icon: OrbitIconName;
  subtitle?: string;
  meta?: string;
  metrics?: Array<{ label: string; value: string }>;
  tabs?: string[];
  blocks: ReferenceBlock[];
}
