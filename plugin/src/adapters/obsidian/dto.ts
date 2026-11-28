export function safeFrontmatter(frontmatter: Record<string, unknown> | undefined): Record<string, string> {
  if (!frontmatter) return {};
  return Object.fromEntries(
    Object.entries(frontmatter)
      .filter(([key]) => key !== "position")
      .map(([key, value]) => [key, Array.isArray(value) ? value.join(", ") : value == null ? "" : String(value)])
  );
}

export function localDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
