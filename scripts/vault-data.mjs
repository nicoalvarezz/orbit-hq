// Development-only, explicit byte replacements. Never imported by the plugin.
import * as fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";

const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const fail = message => { throw new Error(message); };
const within = (value, prefix) => value === prefix || value.startsWith(`${prefix}/`);
function relative(value) {
  if (typeof value !== "string" || !value || value.includes("\\") || value.includes("\0") || path.isAbsolute(value) || /^[A-Za-z]:/.test(value) || value.split("/").some(p => !p || p === "." || p === "..")) fail(`Invalid relative path: ${value}`);
  return value;
}
function safePath(absolute, missing = false) {
  let current = path.parse(absolute).root;
  for (const part of absolute.slice(current.length).split(path.sep).filter(Boolean)) {
    current = path.join(current, part);
    try { if (fs.lstatSync(current).isSymbolicLink()) fail(`Symlink path: ${current}`); }
    catch (error) { if (missing && error.code === "ENOENT") return; throw error; }
  }
  return absolute;
}
function validate(plan) {
  if (plan.version !== 1 || typeof plan.root !== "string" || !path.isAbsolute(plan.root) || path.resolve(plan.root) !== plan.root) fail("Expected version 1 and canonical absolute root path");
  safePath(plan.root);
  if (!fs.statSync(plan.root).isDirectory()) fail("Root path is not a directory");
  if (!Array.isArray(plan.include) || !plan.include.length || !Array.isArray(plan.exclude) || !Array.isArray(plan.operations)) fail("Expected include, exclude and operations arrays");
  [...plan.include, ...plan.exclude].forEach(relative);
  const seen = new Set();
  for (const op of plan.operations) {
    relative(op.path);
    if (op.path.split("/").some(p => /^(?:_private|\.git|\.obsidian|\.opencode|\.trash|\.ssh)$/i.test(p) || /(?:credential|secret|password|token|api[-_]?key|^dev[ _-]*users\.md$|^\.env(?:\.|$)|\.(?:pem|key|p12)$)/i.test(p)) || within(op.path.toLowerCase(), "machine/migration-recovery")) fail(`Unconditionally excluded path: ${op.path}`);
    if (!plan.include.some(p => within(op.path, p)) || plan.exclude.some(p => within(op.path, p))) fail(`Excluded path: ${op.path}`);
    if (seen.has(op.path)) fail(`Duplicate path: ${op.path}`); seen.add(op.path);
    if (typeof op.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(op.sha256) || typeof op.before !== "string" || !op.before || typeof op.after !== "string" || op.before === op.after) fail(`Invalid replacement: ${op.path}`);
    const target = safePath(path.join(plan.root, op.path));
    const stat = fs.lstatSync(target);
    if (!stat.isFile() || stat.nlink !== 1) fail(`Not a single regular file path: ${op.path}`);
  }
}
function replacement(bytes, op) {
  const before = Buffer.from(op.before), after = Buffer.from(op.after);
  const offset = bytes.indexOf(before);
  if (!before.length || offset < 0 || bytes.indexOf(before, offset + 1) >= 0) fail(`Replacement must match exactly once: ${op.path}`);
  return Buffer.concat([bytes.subarray(0, offset), after, bytes.subarray(offset + before.length)]);
}
function prepare(plan, recovery) {
  return plan.operations.map((op, i) => {
    const target = path.join(plan.root, op.path), current = fs.readFileSync(target);
    const backup = recovery && fs.existsSync(path.join(recovery, `${i}.bak`)) ? fs.readFileSync(path.join(recovery, `${i}.bak`)) : current;
    if (hash(backup) !== op.sha256) fail(`Stale hash: ${op.path}`);
    const next = replacement(backup, op);
    if (![hash(backup), hash(next)].includes(hash(current))) fail(`Concurrent change: ${op.path}`);
    return { path: op.path, beforeHash: hash(backup), afterHash: hash(next), diff: { before: op.before, after: op.after }, target, current, backup, next };
  });
}
function atomic(file, bytes, expected) {
  const temporary = `${file}.migration-${randomUUID()}`;
  try {
    fs.writeFileSync(temporary, bytes, { flag: "wx", mode: fs.statSync(file).mode & 0o777 });
    const fd = fs.openSync(temporary, "r"); try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    if (hash(fs.readFileSync(file)) !== expected) fail(`Concurrent change: ${file}`);
    fs.renameSync(temporary, file);
  } finally { if (fs.existsSync(temporary)) fs.unlinkSync(temporary); }
}
function run(plan, mode, rollback) {
  validate(plan);
  const id = hash(JSON.stringify(plan));
  const recovery = path.join(plan.root, "Machine/migration-recovery", id);
  safePath(recovery, true);
  const manifest = path.join(recovery, "manifest.json");
  safePath(manifest, true);
  if (rollback && (path.resolve(rollback) !== manifest || !fs.existsSync(manifest))) fail("Recovery manifest does not match plan");
  const existing = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, "utf8")) : undefined;
  if (existing && (existing.version !== 1 || existing.planHash !== id)) fail("Invalid recovery manifest");
  if (existing) plan.operations.forEach((op, i) => safePath(path.join(recovery, `${i}.bak`)));
  const files = prepare(plan, existing ? recovery : undefined);
  if (existing && JSON.stringify(existing.files) !== JSON.stringify(files.map(f => ({ path: f.path, beforeHash: f.beforeHash, afterHash: f.afterHash })))) fail("Recovery manifest hashes do not match");
  const changed = files.filter(f => hash(f.current) !== (mode === "rollback" ? f.beforeHash : f.afterHash));
  if (mode === "apply" && changed.length && !fs.existsSync(manifest)) {
    fs.mkdirSync(recovery, { recursive: true, mode: 0o700 }); fs.chmodSync(recovery, 0o700);
    files.forEach((f, i) => fs.writeFileSync(path.join(recovery, `${i}.bak`), f.backup, { flag: "wx", mode: 0o600 }));
    fs.writeFileSync(manifest, JSON.stringify({ version: 1, planHash: id, files: files.map(f => ({ path: f.path, beforeHash: f.beforeHash, afterHash: f.afterHash })) }, null, 2), { flag: "wx", mode: 0o600 });
  }
  if (mode === "apply" || mode === "rollback") {
    for (const f of files) if (hash(fs.readFileSync(f.target)) !== hash(f.current)) fail(`Concurrent change: ${f.path}`);
    for (const f of changed) atomic(f.target, mode === "rollback" ? f.backup : f.next, hash(f.current));
  }
  return { mode, counts: { planned: files.length, changed: changed.length, unchanged: files.length - changed.length }, files: files.map(({ path, beforeHash, afterHash, diff }) => ({ path, beforeHash, afterHash, diff })), ...((mode === "apply" || mode === "rollback") ? { recovery: manifest } : {}) };
}
try {
  const args = process.argv.slice(2);
  let planFile, rollback, mode = "dry-run", explicitMode = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--plan" || arg === "--rollback") {
      const value = args[++i];
      if (!value || value.startsWith("--")) fail(`Missing value: ${arg}`);
      if (arg === "--plan") { if (planFile) fail("Duplicate --plan"); planFile = value; }
      else { if (explicitMode) fail("Conflicting modes"); rollback = value; mode = "rollback"; explicitMode = true; }
    } else if (["--apply", "--dry-run", "--audit"].includes(arg)) {
      if (explicitMode) fail("Conflicting modes"); mode = arg.slice(2); explicitMode = true;
    } else fail(`Unknown flag: ${arg}`);
  }
  if (!planFile) fail("Usage: node scripts/vault-data.mjs --plan plan.json [--audit|--dry-run|--apply|--rollback manifest.json]");
  const plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
  console.log(JSON.stringify(run(plan, mode, rollback), null, 2));
} catch (error) {
  console.log(JSON.stringify({ error: error.message })); process.exitCode = 1;
}
