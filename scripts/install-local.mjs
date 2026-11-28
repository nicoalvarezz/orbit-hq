import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const vault = process.env.ORBIT_VAULT_PATH;
if (!vault) {
  console.error("Set ORBIT_VAULT_PATH to the vault root before running install:local.");
  process.exit(1);
}

const target = resolve(vault, ".obsidian/plugins/orbit-hq");
await mkdir(target, { recursive: true });
for (const file of ["main.js", "manifest.json", "styles.css"]) {
  await copyFile(resolve("dist", file), resolve(target, file));
}
console.log(`Installed Orbit HQ artifacts to ${target}`);
