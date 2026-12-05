import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const targets = [
  join(root, "frontend/src/lib/orbit-ui"),
  join(root, "frontend/src/screens")
];
const allowedLiteralFile = join(root, "frontend/src/lib/orbit-ui/styles/tokens.css");
const colorLiteral = /#[\da-f]{3,8}\b|\b(?:rgb|hsl)a?\s*\(|(?:linear|radial)-gradient\s*\(/gi;
const failures = [];

async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await visit(path);
      continue;
    }
    if (![".css", ".svelte"].includes(extname(path)) || path === allowedLiteralFile) continue;
    const source = await readFile(path, "utf8");
    for (const match of source.matchAll(colorLiteral)) {
      const line = source.slice(0, match.index).split("\n").length;
      failures.push(`${relative(root, path)}:${line}: ${match[0]}`);
    }
  }
}

for (const target of targets) await visit(target);

if (failures.length) {
  console.error("Orbit UI colour literals must be defined as tokens:\n" + failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Orbit UI token check passed.");
}
