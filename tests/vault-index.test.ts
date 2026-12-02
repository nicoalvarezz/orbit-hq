import { afterEach, describe, expect, it, vi } from "vitest";

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as dto from "../plugin/src/adapters/obsidian/dto";

// Obsidian ships declarations, not a Node runtime. Execute the real adapter
// with only its host APIs replaced, rather than importing a fictitious package.
const source = readFileSync(new URL("../plugin/src/adapters/obsidian/VaultIndexAdapter.ts", import.meta.url), "utf8");
const module = { exports: {} as any };
const require = createRequire(import.meta.url);
class HostFile {}
runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, {
  module, exports: module.exports, window: globalThis,
  require: (name: string) => name === "obsidian" ? { TFile: HostFile }
    : name === "@core" ? { NoteInput: class NoteInput {
      constructor(public path: string, public basename: string, public modified: number,
        public frontmatterJson: string, public content: string, public relationshipsJson = "{}") {}
    } } : name === "./dto" ? dto : require(name)
});
const { VaultIndexAdapter } = module.exports;

const settings = { dailyFolder: "Daily", projectFolder: "Projects", taskFile: "TaskForge.md",
  inboxFolders: [], excludedFolders: ["Excluded"], agentLogFolders: [], overdueWeight: 80, dueTodayWeight: 50, inboxWeight: 30 };

function fixture(paths: string[]) {
  const config = {
    ...settings,
    inboxFolders: [...settings.inboxFolders],
    excludedFolders: [...settings.excludedFolders],
    agentLogFolders: [...settings.agentLogFolders]
  };
  const files = paths.map((path) => Object.assign(new HostFile(), { path, basename: path.split("/").slice(-1)[0].replace(/\.md$/, ""),
    name: path.split("/").slice(-1)[0], extension: "md", stat: { mtime: 1 } }));
  const cachedRead = vi.fn(async () => "- [ ] Work");
  const getFileCache = vi.fn((_file: { path: string }) => ({ frontmatter: { type: "project" } }));
  const metadataEvents = new Map<string, (...args: any[]) => void>();
  const vaultEvents = new Map<string, (...args: any[]) => void>();
  const app = { vault: { getMarkdownFiles: vi.fn(() => files), cachedRead,
      on: vi.fn((name, cb) => { vaultEvents.set(name, cb); return {}; }), offref: vi.fn() },
    metadataCache: { getFileCache, on: vi.fn((name, cb) => { metadataEvents.set(name, cb); return {}; }),
      offref: vi.fn(), getFirstLinkpathDest: vi.fn() } };
  const sink = { replaceNotes: vi.fn(), upsertNote: vi.fn(), removeNote: vi.fn() };
  return { app, sink, files, cachedRead, getFileCache, metadataEvents, vaultEvents, config,
    adapter: new VaultIndexAdapter(app as never, () => config, sink) };
}

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("vault indexing safety", () => {
  it("can rebuild the authorized index after mappings change", async () => {
    const f = fixture(["Notes/Existing.md"]);
    await f.adapter.start();
    f.sink.replaceNotes.mockClear();
    f.config.excludedFolders.push("Notes");
    await f.adapter.refresh();
    expect(f.sink.replaceNotes).toHaveBeenCalledTimes(1);
    expect(f.sink.replaceNotes.mock.calls[0][0]).toEqual([]);
    f.adapter.dispose();
  });

  it("publishes create and delete events without rescanning the vault", async () => {
    vi.useFakeTimers();
    const f = fixture(["Notes/Existing.md"]);
    await f.adapter.start();
    const created = Object.assign(new HostFile(), {
      path: "Notes/New.md", basename: "New", name: "New.md", extension: "md", stat: { mtime: 2 }
    });
    f.vaultEvents.get("create")?.(created);
    await vi.advanceTimersByTimeAsync(120);
    expect(f.sink.upsertNote).toHaveBeenCalledTimes(1);
    expect(f.sink.upsertNote.mock.calls[0][0].path).toBe("Notes/New.md");
    f.vaultEvents.get("delete")?.(created);
    expect(f.sink.removeNote).toHaveBeenCalledWith("Notes/New.md");
    expect(f.app.vault.getMarkdownFiles).toHaveBeenCalledTimes(1);
    f.adapter.dispose();
  });

  it("diagnoses ambiguous unqualified project links instead of attaching the first filename match", async () => {
    const f = fixture(["Notes/Child.md", "Projects/A/Plan.md", "Projects/B/Plan.md"]);
    f.getFileCache.mockImplementation((file) => file.path === "Notes/Child.md"
      ? { frontmatter: { project: "[[Plan]]" } } as any : { frontmatter: { type: "project" } });
    f.app.metadataCache.getFirstLinkpathDest.mockReturnValue(f.files[1]);
    await f.adapter.start();
    const context = JSON.parse(f.sink.replaceNotes.mock.calls[0][0][0].relationshipsJson);
    expect(context.projectPaths).toEqual([]);
    expect(context.issues[0].message).toContain("ambiguous");
    f.adapter.dispose();
  });
  it("re-resolves relationships after metadata resolution without re-reading note bodies", async () => {
    vi.useFakeTimers();
    const f = fixture(["TaskForge.md", "Notes/Child.md"]);
    f.getFileCache.mockImplementation(() => ({ frontmatter: { project: "[[Plan]]" } }) as any);
    await f.adapter.start();
    f.app.metadataCache.getFirstLinkpathDest.mockReturnValue({ path: "Projects/Plan.md" });
    f.metadataEvents.get("resolved")?.();
    await vi.advanceTimersByTimeAsync(120);
    expect(f.sink.upsertNote).toHaveBeenCalledTimes(2);
    expect(JSON.parse(f.sink.upsertNote.mock.calls[1][0].relationshipsJson).projectPaths).toEqual(["Projects/Plan.md"]);
    expect(f.cachedRead).toHaveBeenCalledTimes(1);
    f.adapter.dispose();
  });

  it("rechecks safety before delayed reads when a queued file moves into private scope", async () => {
    vi.useFakeTimers();
    const f = fixture(["TaskForge.md"]);
    await f.adapter.start();
    f.metadataEvents.get("changed")!(f.files[0]);
    f.files[0].path = "_Private/TaskForge.md";
    await vi.advanceTimersByTimeAsync(120);
    expect(f.getFileCache).toHaveBeenCalledTimes(1);
    expect(f.sink.upsertNote).not.toHaveBeenCalled();
    f.adapter.dispose();
  });

  it("releases metadata listeners and does not publish an in-flight read after disposal", async () => {
    vi.useFakeTimers();
    const f = fixture(["TaskForge.md"]);
    await f.adapter.start();
    let finish!: (value: string) => void;
    f.cachedRead.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
    f.metadataEvents.get("changed")!(f.files[0]);
    await vi.advanceTimersByTimeAsync(120);
    f.adapter.dispose();
    finish("- [ ] New work");
    await vi.advanceTimersByTimeAsync(0);
    expect(f.sink.upsertNote).not.toHaveBeenCalled();
    expect(f.app.metadataCache.offref).toHaveBeenCalledTimes(2);
  });

  it("keeps healthy records when one content read fails and reports a non-secret diagnostic", async () => {
    const f = fixture(["TaskForge.md", "Projects/Healthy.md"]);
    f.cachedRead.mockRejectedValue(new Error("sensitive host error must not enter dashboard"));
    await expect(f.adapter.start()).resolves.toBeUndefined();
    const notes = f.sink.replaceNotes.mock.calls[0][0];
    expect(notes).toHaveLength(2);
    expect(JSON.parse(notes[0].relationshipsJson).issues).toEqual([
      { path: "TaskForge.md", field: "content", message: "Content could not be read; values from this source are unavailable" }
    ]);
    f.adapter.dispose();
  });

  it("resolves explicit project metadata and task links through Obsidian, retaining source line numbers", async () => {
    const f = fixture(["TaskForge.md", "Notes/Child.md"]);
    f.getFileCache.mockImplementation((file) => file.path === "TaskForge.md"
      ? { frontmatter: {}, links: [{ link: "Plan#Scope|alias", position: { start: { line: 2 } } }] } as any
      : { frontmatter: { project: ["[[Plan#Scope|alias]]"] } } as any);
    f.app.metadataCache.getFirstLinkpathDest.mockImplementation((link: string, _source: string) =>
      link === "Plan" ? { path: "Projects/Plan.md" } : null);
    await f.adapter.start();
    const notes = f.sink.replaceNotes.mock.calls[0][0];
    expect(JSON.parse(notes[0].relationshipsJson).taskProjects).toEqual({ "2": ["Projects/Plan.md"] });
    expect(JSON.parse(notes[1].relationshipsJson).projectPaths).toEqual(["Projects/Plan.md"]);
    expect(f.app.metadataCache.getFirstLinkpathDest).toHaveBeenCalledWith("Plan", "Notes/Child.md");
    f.adapter.dispose();
  });

  it("never reads or indexes private, credentials, configured exclusions, templates or instruction notes", async () => {
    const f = fixture(["TaskForge.md", "Projects/Real.md", "_Private/Secrets.md", "Excluded/Note.md",
      "00 Human/60 Areas/Teckro/Users/Dev Users.md", "00 Human/80 Templates/Project.md", "Projects/AGENTS.md",
      "TaskForge/Internal.md", ".obsidian/Hidden.md"]);
    await f.adapter.start();
    expect(f.getFileCache.mock.calls.map(([file]) => file.path)).toEqual(["TaskForge.md", "Projects/Real.md"]);
    expect(f.sink.replaceNotes.mock.calls[0][0].map((note: any) => note.path)).toEqual(["TaskForge.md", "Projects/Real.md"]);
    expect(f.cachedRead).toHaveBeenCalledTimes(1);
    f.adapter.dispose();
  });
});
