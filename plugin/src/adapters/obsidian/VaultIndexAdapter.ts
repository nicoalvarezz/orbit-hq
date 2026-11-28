import { TFile, type App, type EventRef, type TAbstractFile } from "obsidian";
import { NoteInput } from "@core";
import type { OrbitSettings } from "../../settings";
import { safeFrontmatter } from "./dto";

export interface IndexSink {
  replaceNotes(notes: NoteInput[]): void;
  upsertNote(note: NoteInput): void;
  removeNote(path: string): void;
}

export class VaultIndexAdapter {
  private readonly events: EventRef[] = [];
  private readonly pending = new Map<string, number>();
  private disposed = false;

  constructor(
    private readonly app: App,
    private readonly settings: () => OrbitSettings,
    private readonly sink: IndexSink
  ) {}

  async start(): Promise<void> {
    const notes = await Promise.all(this.app.vault.getMarkdownFiles().map((file) => this.toInput(file)));
    if (this.disposed) return;
    this.sink.replaceNotes(notes);
    this.events.push(
      this.app.metadataCache.on("changed", (file) => this.queue(file)),
      this.app.vault.on("create", (file) => this.handleCreate(file)),
      this.app.vault.on("delete", (file) => this.handleDelete(file)),
      this.app.vault.on("rename", (file, oldPath) => this.handleRename(file, oldPath))
    );
  }

  dispose(): void {
    this.disposed = true;
    for (const event of this.events) this.app.vault.offref(event);
    this.events.length = 0;
    for (const timer of this.pending.values()) window.clearTimeout(timer);
    this.pending.clear();
  }

  private handleCreate(file: TAbstractFile): void {
    if (file instanceof TFile && file.extension === "md") this.queue(file);
  }

  private handleDelete(file: TAbstractFile): void {
    if (file instanceof TFile && file.extension === "md") this.sink.removeNote(file.path);
  }

  private handleRename(file: TAbstractFile, oldPath: string): void {
    if (oldPath.endsWith(".md")) this.sink.removeNote(oldPath);
    if (file instanceof TFile && file.extension === "md") this.queue(file);
  }

  private queue(file: TFile): void {
    const prior = this.pending.get(file.path);
    if (prior) window.clearTimeout(prior);
    this.pending.set(file.path, window.setTimeout(async () => {
      this.pending.delete(file.path);
      if (!this.disposed) this.sink.upsertNote(await this.toInput(file));
    }, 120));
  }

  private async toInput(file: TFile): Promise<NoteInput> {
    const cache = this.app.metadataCache.getFileCache(file);
    const frontmatter = safeFrontmatter(cache?.frontmatter);
    const settings = this.settings();
    const isDailyNote = file.path.startsWith(`${settings.dailyFolder}/`) && /^\d{4}-\d{2}-\d{2}\.md$/.test(file.name);
    const needsContent = file.path === settings.taskFile || isDailyNote;
    const content = needsContent ? await this.app.vault.cachedRead(file) : "";
    const tags = (cache?.tags ?? []).map(({ tag }) => tag);
    return new NoteInput(file.path, file.basename, file.stat.mtime, file.stat.ctime, JSON.stringify(frontmatter), tags, content);
  }
}
