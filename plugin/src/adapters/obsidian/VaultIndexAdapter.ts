import { TFile, type App, type EventRef, type TAbstractFile } from "obsidian";
import { NoteInput } from "@core";
import type { OrbitSettings } from "../../settings";
import { isBusinessSource, safeFrontmatter } from "./dto";

export interface IndexSink {
  replaceNotes(notes: NoteInput[]): void;
  upsertNote(note: NoteInput): void;
  removeNote(path: string): void;
}

export class VaultIndexAdapter {
  private readonly events: EventRef[] = [];
  private readonly metadataEvents: EventRef[] = [];
  private readonly pending = new Map<string, number>();
  private readonly contentCache = new Map<string, { modified: number; content: string }>();
  private disposed = false;

  constructor(
    private readonly app: App,
    private readonly settings: () => OrbitSettings,
    private readonly sink: IndexSink
  ) {}

  async start(): Promise<void> {
    await this.refresh();
    if (this.disposed) return;
    this.metadataEvents.push(this.app.metadataCache.on("changed", (file) => this.queue(file)));
    this.metadataEvents.push(this.app.metadataCache.on("resolved", () => {
      for (const file of this.app.vault.getMarkdownFiles()) this.queue(file, true);
    }));
    this.events.push(
      this.app.vault.on("create", (file) => this.handleCreate(file)),
      this.app.vault.on("delete", (file) => this.handleDelete(file)),
      this.app.vault.on("rename", (file, oldPath) => this.handleRename(file, oldPath))
    );
  }

  async refresh(): Promise<void> {
    const notes = await Promise.all(this.app.vault.getMarkdownFiles()
      .filter((file) => isBusinessSource(file.path, this.settings().excludedFolders))
      .map((file) => this.toInput(file)));
    if (this.disposed) return;
    this.sink.replaceNotes(notes);
  }

  dispose(): void {
    this.disposed = true;
    for (const event of this.events) this.app.vault.offref(event);
    for (const event of this.metadataEvents) this.app.metadataCache.offref(event);
    this.events.length = 0;
    this.metadataEvents.length = 0;
    for (const timer of this.pending.values()) window.clearTimeout(timer);
    this.pending.clear();
    this.contentCache.clear();
  }

  private handleCreate(file: TAbstractFile): void {
    if (file instanceof TFile && file.extension === "md") this.queue(file);
  }

  private handleDelete(file: TAbstractFile): void {
    this.contentCache.delete(file.path);
    if (file instanceof TFile && file.extension === "md") this.sink.removeNote(file.path);
  }

  private handleRename(file: TAbstractFile, oldPath: string): void {
    this.contentCache.delete(oldPath);
    if (oldPath.endsWith(".md")) this.sink.removeNote(oldPath);
    if (file instanceof TFile && file.extension === "md") this.queue(file);
  }

  private queue(file: TFile, metadataOnly = false): void {
    if (!isBusinessSource(file.path, this.settings().excludedFolders)) return;
    const path = file.path;
    const prior = this.pending.get(path);
    if (prior) window.clearTimeout(prior);
    this.pending.set(path, window.setTimeout(async () => {
      this.pending.delete(path);
      if (this.disposed || file.path !== path || !isBusinessSource(path, this.settings().excludedFolders)) return;
      const input = await this.toInput(file, metadataOnly);
      if (!this.disposed && file.path === path && isBusinessSource(path, this.settings().excludedFolders)) this.sink.upsertNote(input);
    }, 120));
  }

  private async toInput(file: TFile, metadataOnly = false): Promise<NoteInput> {
    const cache = this.app.metadataCache.getFileCache(file);
    const frontmatter = safeFrontmatter(cache?.frontmatter);
    const settings = this.settings();
    const isDailyNote = file.path.startsWith(`${settings.dailyFolder}/`) && /^\d{4}-\d{2}-\d{2}\.md$/.test(file.name);
    const needsContent = file.path === settings.taskFile || isDailyNote;
    const issues: Array<{ path: string; field: string; message: string }> = [];
    let content = "";
    if (needsContent) {
      try {
        const cached = this.contentCache.get(file.path);
        content = metadataOnly && cached?.modified === file.stat.mtime
          ? cached.content : await this.app.vault.cachedRead(file);
        if (!this.disposed) this.contentCache.set(file.path, { modified: file.stat.mtime, content });
      }
      catch { issues.push({ path: file.path, field: "content", message: "Content could not be read; values from this source are unavailable" }); }
    }
    const projectPaths: string[] = [];
    const taskProjects: Record<string, string[]> = {};
    const resolve = (value: string): string | null => {
      const linkpath = value.trim().replace(/^\[\[/, "").replace(/\]\]$/, "").split("|")[0].split("#")[0].trim();
      if (!linkpath) return null;
      if (!linkpath.includes("/")) {
        const basename = linkpath.replace(/\.md$/, "");
        const candidates = this.app.vault.getMarkdownFiles().filter((candidate) =>
          candidate.basename === basename && isBusinessSource(candidate.path, settings.excludedFolders));
        if (candidates.length > 1) {
          issues.push({ path: file.path, field: "project", message: "Project reference is ambiguous; use a vault-relative path-qualified wikilink" });
          return null;
        }
      }
      const target = this.app.metadataCache.getFirstLinkpathDest(linkpath, file.path);
      return target && isBusinessSource(target.path, settings.excludedFolders) ? target.path : null;
    };
    const explicitProject = "project" in frontmatter || "projects" in frontmatter;
    for (const key of ["project", "projects"]) {
      const raw = frontmatter[key];
      if (raw == null || raw === "") continue;
      for (const value of Array.isArray(raw) ? raw : [raw]) {
        const priorIssues = issues.length;
        const path = typeof value === "string" ? resolve(value) : null;
        if (path) projectPaths.push(path);
        else if (issues.length === priorIssues) issues.push({ path: file.path, field: key, message: "Project reference could not be resolved" });
      }
    }
    if (file.path === settings.taskFile) {
      for (const link of cache?.links ?? []) {
        const path = resolve(link.link);
        if (path) (taskProjects[String(link.position.start.line)] ??= []).push(path);
      }
    }
    return new NoteInput(file.path, file.basename, file.stat.mtime, JSON.stringify(frontmatter), content,
      JSON.stringify({ projectPaths: [...new Set(projectPaths)], explicitProject, taskProjects, issues }));
  }
}
