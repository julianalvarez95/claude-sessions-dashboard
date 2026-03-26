"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { SessionCard } from "./SessionCard";
import { ParsedSession, ProjectAggregate } from "@/lib/types";

type SessionGridProps = {
  sessions: ParsedSession[];
  projects: ProjectAggregate[];
  loading: boolean;
};

export function SessionGrid({ sessions, projects, loading }: SessionGridProps) {
  const statusMap = new Map(projects.map((p) => [p.projectKey, p.status]));

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-40 bg-gray-800 rounded-lg" />
        ))}
      </div>
    );
  }

  const sorted = [...sessions].sort((a, b) =>
    (b.startedAt ?? "").localeCompare(a.startedAt ?? "")
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {sorted.map((s) => (
        <SessionCard
          key={s.sessionId + s.sourceFile}
          session={s}
          projectStatus={statusMap.get(s.projectKey) ?? "active"}
        />
      ))}
    </div>
  );
}
