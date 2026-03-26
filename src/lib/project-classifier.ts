/** Decode the directory name used by Claude (~/.claude/projects/<encoded-path>/).
 *  Claude encodes project paths by replacing '/' with '-' and prepending a leading '-'.
 *  Decoding is lossy (we can't distinguish a '-' in a dir name from a path separator),
 *  so this is only a fallback when 'cwd' is not present in any record.
 */
export function decodeProjectPath(dirName: string): string {
  // dirName starts with '-' (represents '/'), each '-' represents '/'
  return "/" + dirName.slice(1).replace(/-/g, "/");
}

export function deriveProjectName(projectPath: string): string {
  const parts = projectPath.split("/").filter(Boolean);
  return parts[parts.length - 1] || projectPath;
}

export function slugify(projectPath: string): string {
  return projectPath
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const MS_PER_DAY = 86_400_000;

export function deriveStatus(
  lastSeenAt: string | null,
  now: Date = new Date()
): "active" | "inactive" | "abandoned" {
  if (!lastSeenAt) return "abandoned";
  const diff = now.getTime() - new Date(lastSeenAt).getTime();
  const days = diff / MS_PER_DAY;
  if (days <= 7) return "active";
  if (days <= 30) return "inactive";
  return "abandoned";
}
