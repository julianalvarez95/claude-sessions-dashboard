import { ParsedSession, ProjectAggregate, DayAggregate, FilterState } from "./types";
import { deriveStatus } from "./project-classifier";

export function buildProjectAggregates(
  sessions: ParsedSession[],
  now: Date = new Date()
): ProjectAggregate[] {
  const map = new Map<string, ProjectAggregate>();

  for (const s of sessions) {
    let agg = map.get(s.projectKey);
    if (!agg) {
      agg = {
        projectKey: s.projectKey,
        projectName: s.projectName,
        projectPath: s.projectPath,
        status: "active",
        totalSessions: 0,
        totalTokens: 0,
        inputTokens: 0,
        outputTokens: 0,
        firstSeenAt: null,
        lastSeenAt: null,
        activeDays: 0,
        avgTokensPerSession: 0,
      };
      map.set(s.projectKey, agg);
    }

    agg.totalSessions += 1;
    agg.totalTokens += s.totalTokens;
    agg.inputTokens += s.inputTokens;
    agg.outputTokens += s.outputTokens;

    if (s.startedAt) {
      if (!agg.firstSeenAt || s.startedAt < agg.firstSeenAt) agg.firstSeenAt = s.startedAt;
      if (!agg.lastSeenAt || s.startedAt > agg.lastSeenAt) agg.lastSeenAt = s.startedAt;
    }
  }

  // Compute activeDays and avgTokensPerSession per project
  for (const [key, agg] of map.entries()) {
    const projectSessions = sessions.filter((s) => s.projectKey === key);
    const days = new Set(
      projectSessions
        .filter((s) => s.startedAt)
        .map((s) => s.startedAt!.slice(0, 10))
    );
    agg.activeDays = days.size;
    agg.avgTokensPerSession =
      agg.totalSessions > 0 ? Math.round(agg.totalTokens / agg.totalSessions) : 0;
    agg.status = deriveStatus(agg.lastSeenAt, now);
  }

  return Array.from(map.values()).sort((a, b) => b.totalTokens - a.totalTokens);
}

export function buildDayAggregates(sessions: ParsedSession[]): DayAggregate[] {
  const map = new Map<string, DayAggregate>();

  for (const s of sessions) {
    if (!s.startedAt) continue;
    const date = s.startedAt.slice(0, 10);
    let day = map.get(date);
    if (!day) {
      day = { date, totalTokens: 0, sessionCount: 0, projectKeys: [] };
      map.set(date, day);
    }
    day.totalTokens += s.totalTokens;
    day.sessionCount += 1;
    if (!day.projectKeys.includes(s.projectKey)) {
      day.projectKeys.push(s.projectKey);
    }
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function filterSessions(
  sessions: ParsedSession[],
  filters: Partial<FilterState>
): ParsedSession[] {
  return sessions.filter((s) => {
    if (filters.from && s.startedAt && s.startedAt.slice(0, 10) < filters.from) return false;
    if (filters.to && s.startedAt && s.startedAt.slice(0, 10) > filters.to) return false;
    if (filters.projectKey && s.projectKey !== filters.projectKey) return false;
    return true;
  });
}

/** Filter sessions to a specific status (requires project aggregates). */
export function filterByStatus(
  sessions: ParsedSession[],
  projects: ProjectAggregate[],
  status: FilterState["status"]
): ParsedSession[] {
  if (!status) return sessions;
  const keys = new Set(projects.filter((p) => p.status === status).map((p) => p.projectKey));
  return sessions.filter((s) => keys.has(s.projectKey));
}
