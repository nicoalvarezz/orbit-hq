import { afterEach, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, statSync, symlinkSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { resolve, join } from "node:path";
import { homedir } from "node:os";

const scratch = join(homedir(), ".hermes/cache/scratch");
const roots: string[] = [];
const hash = (bytes: string | Buffer) => createHash("sha256").update(bytes).digest("hex");
const original = '\uFEFF---\r\ndate_started: 2026-11-26\r\nunknown: [keep, me]\r\n---\r\nHuman prose 👋\r\n';
function fixture() {
  mkdirSync(scratch, { recursive: true });
  const root = mkdtempSync(join(scratch, "vault-data-test-")); roots.push(root);
  mkdirSync(join(root, "Templates"));
  const file = join(root, "Templates/Project.md"); writeFileSync(file, original);
  const plan = { version: 1, root, include: ["Templates"], exclude: [] as string[], operations: [{ path: "Templates/Project.md", sha256: hash(original), before: "date_started: 2026-11-26", after: 'date_started: "{{date:YYYY-MM-DD}}"' }] };
  const path = join(root, "plan.json"); writeFileSync(path, JSON.stringify(plan));
  return { root, file, plan, path, save: () => writeFileSync(path, JSON.stringify(plan)) };
}
function cli(...args: string[]) {
  const result = spawnSync(process.execPath, [resolve("scripts/vault-data.mjs"), ...args], { encoding: "utf8" });
  return { status: result.status, report: result.stdout ? JSON.parse(result.stdout) : { error: result.stderr } };
}
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });
it("unconditionally excludes retained development-user credential records", () => {
  const f = fixture();
  writeFileSync(join(f.root, "Templates/Dev Users.md"), original);
  f.plan.operations[0].path = "Templates/Dev Users.md";
  f.save();
  const result = cli("--plan", f.path, "--apply");
  expect(result.status).toBe(1);
  expect(result.report.error).toMatch(/Unconditionally excluded/);
  expect(existsSync(join(f.root, "Machine"))).toBe(false);
});
it("defaults to deterministic read-only dry-run with exact byte diff", () => {
  const f = fixture(); const a = cli("--plan", f.path); const b = cli("--plan", f.path);
  expect(a.status).toBe(0); expect(a).toEqual(b);
  expect(a.report.counts).toEqual({ planned: 1, changed: 1, unchanged: 0 });
  expect(a.report.files[0]).toMatchObject({ path: "Templates/Project.md", beforeHash: hash(original), diff: { before: f.plan.operations[0].before, after: f.plan.operations[0].after } });
  expect(readFileSync(f.file, "utf8")).toBe(original);
  expect(existsSync(join(f.root, "Machine"))).toBe(false);
});
it("backs up before apply, preserves bytes, repeats safely and rolls back", () => {
  const f = fixture(); const result = cli("--plan", f.path, "--apply");
  expect(result.status).toBe(0); expect(result.report.mode).toBe("apply");
  const manifest = result.report.recovery;
  expect(manifest.startsWith(join(f.root, "Machine/migration-recovery/"))).toBe(true);
  expect(statSync(join(manifest, "..")).mode & 0o777).toBe(0o700);
  expect(statSync(manifest).mode & 0o777).toBe(0o600);
  expect(readFileSync(join(manifest, "../0.bak"), "utf8")).toBe(original);
  expect(statSync(join(manifest, "../0.bak")).mode & 0o777).toBe(0o600);
  expect(readFileSync(f.file, "utf8")).toBe(original.replace(f.plan.operations[0].before, f.plan.operations[0].after));
  expect(cli("--plan", f.path, "--apply").report.counts).toEqual({ planned: 1, changed: 0, unchanged: 1 });
  expect(cli("--plan", f.path, "--rollback", manifest).status).toBe(0);
  expect(readFileSync(f.file, "utf8")).toBe(original);
  expect(cli("--plan", f.path, "--rollback", manifest).report.counts.unchanged).toBe(1);
});
it.each(["_Private/secret.md", "Templates/credentials.json", "Templates/.env", "Templates/token.md", "../escape.md", "/absolute.md", "Templates/../Project.md", "Machine/migration-recovery/f.md"])("rejects forbidden path %s before reading or writing", relative => {
  const f = fixture(); f.plan.include = ["Templates", "_Private", "Machine"]; f.plan.operations[0].path = relative; f.save();
  const r = cli("--plan", f.path, "--apply");
  expect(r.status).toBe(1); expect(r.report.error).toMatch(/path|excluded/i);
  expect(existsSync(join(f.root, "Machine"))).toBe(false);
});
it.each(["not-included", "excluded", "duplicate", "bad-hash", "invalid-version", "unknown-flag", "conflicting-flags", "symlink", "recovery-symlink"])("validates %s without modifying notes", scenario => {
  const f = fixture(); let flags = ["--apply"];
  if (scenario === "not-included") f.plan.include = ["Other"];
  if (scenario === "excluded") f.plan.exclude = ["Templates"];
  if (scenario === "duplicate") f.plan.operations.push({ ...f.plan.operations[0] });
  if (scenario === "bad-hash") f.plan.operations[0].sha256 = "broken";
  if (scenario === "invalid-version") f.plan.version = 2;
  if (scenario === "unknown-flag") flags = ["--typo"];
  if (scenario === "conflicting-flags") flags = ["--apply", "--dry-run"];
  if (scenario === "symlink") { symlinkSync(f.file, join(f.root, "Templates/Link.md")); f.plan.operations[0].path = "Templates/Link.md"; }
  if (scenario === "recovery-symlink") symlinkSync(join(f.root, "Templates"), join(f.root, "Machine"));
  f.save(); expect(cli("--plan", f.path, ...flags).status).toBe(1);
  expect(readFileSync(f.file, "utf8")).toBe(original);
});
it("audit is read-only and validates all replacements before any write", () => {
  const f = fixture(); expect(cli("--plan", f.path, "--audit").report.mode).toBe("audit");
  writeFileSync(join(f.root, "Templates/Second.md"), "not the expected content");
  f.plan.operations.push({ ...f.plan.operations[0], path: "Templates/Second.md" }); f.save();
  expect(cli("--plan", f.path, "--apply").status).toBe(1);
  expect(readFileSync(f.file, "utf8")).toBe(original); expect(existsSync(join(f.root, "Machine"))).toBe(false);
});
it("refuses stale input, ambiguous replacement, and rollback concurrent changes", () => {
  const f = fixture(); writeFileSync(f.file, original + "changed");
  expect(cli("--plan", f.path, "--apply").status).toBe(1);
  writeFileSync(f.file, original + original); f.plan.operations[0].sha256 = hash(original + original); f.save();
  expect(cli("--plan", f.path, "--apply").status).toBe(1);
  writeFileSync(f.file, original); f.plan.operations[0].sha256 = hash(original); f.save();
  const applied = cli("--plan", f.path, "--apply"); writeFileSync(f.file, "concurrent edit");
  expect(cli("--plan", f.path, "--rollback", applied.report.recovery).status).toBe(1);
  expect(readFileSync(f.file, "utf8")).toBe("concurrent edit");
});
it("rechecks the destination hash immediately before atomic replacement", () => {
  const f = fixture(); const preload = join(f.root, "concurrent.mjs");
  writeFileSync(preload, `import fs from 'node:fs'; import {syncBuiltinESMExports} from 'node:module';
    const write = fs.writeFileSync; fs.writeFileSync = function(file, ...args) {
      const result = write.call(this, file, ...args);
      if (String(file).includes('.migration-')) write(${JSON.stringify(f.file)}, 'external edit');
      return result;
    }; syncBuiltinESMExports();`);
  const result = spawnSync(process.execPath, ["--import", preload, resolve("scripts/vault-data.mjs"), "--plan", f.path, "--apply"], { encoding: "utf8" });
  expect(result.status).toBe(1); expect(JSON.parse(result.stdout).error).toMatch(/Concurrent/);
  expect(readFileSync(f.file, "utf8")).toBe("external edit");
});
it.each(["backup", "manifest", "missing-manifest"])("rejects damaged %s during rollback", damage => {
  const f = fixture(); const applied = cli("--plan", f.path, "--apply"); const manifest = applied.report.recovery;
  if (damage === "backup") writeFileSync(join(manifest, "../0.bak"), "bad");
  if (damage === "manifest") writeFileSync(manifest, "{}");
  if (damage === "missing-manifest") rmSync(manifest);
  const bytes = readFileSync(f.file); expect(cli("--plan", f.path, "--rollback", manifest).status).toBe(1);
  expect(readFileSync(f.file)).toEqual(bytes);
});
