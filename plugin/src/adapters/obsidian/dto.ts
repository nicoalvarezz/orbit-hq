export function safeFrontmatter(frontmatter: Record<string, unknown> | undefined): Record<string, unknown> {
  return Object.fromEntries(Object.entries(frontmatter ?? {}).filter(([key]) => key !== "position"));
}

export function isBusinessSource(path: string, excludedFolders: readonly string[]): boolean {
  const blocked = ["_Private", ".obsidian", ".opencode", ".trash", "TaskForge", "Machine/migration-recovery", "00 Human/80 Templates",
    "00 Human/60 Areas/Teckro/Users/Dev Users.md", ...excludedFolders];
  return !path.split("/").some((part) => /^(?:agents\.md|_private|\.git|\.obsidian|\.opencode|\.trash)$/i.test(part) || /(?:credential|secret|password|token|api[-_]?key|^dev[ _-]*users\.md$|^\.env(?:\.|$))/i.test(part)) &&
    !blocked.some((root) => path === root || path.startsWith(`${root}/`));
}

export function localDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
