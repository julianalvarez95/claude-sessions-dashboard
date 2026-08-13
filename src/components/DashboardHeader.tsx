"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SessionsResponse } from "@/lib/types";
import { formatTokenCount, formatDate } from "@/lib/utils";

type DashboardHeaderProps = {
  data: SessionsResponse | null;
  loading: boolean;
};

function KPI({
  label,
  value,
  loading,
  className,
}: {
  label: string;
  value: string;
  loading: boolean;
  className?: string;
}) {
  return (
    <Card className={`bg-gray-900 border-gray-700 ${className ?? ""}`}>
      <CardContent className="p-4">
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{label}</p>
        {loading ? (
          <Skeleton className="h-7 w-24 bg-gray-700" />
        ) : (
          <p className="text-2xl font-bold text-white truncate">{value}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function DashboardHeader({ data, loading }: DashboardHeaderProps) {
  const totalSessions = data?.sessions?.length ?? 0;
  const totalTokens = data
    ? data.sessions.reduce((s, x) => s + x.totalTokens, 0)
    : 0;
  const activeProjects = data
    ? data.projects.filter((p) => p.status === "active").length
    : 0;
  const activeDays = data?.days?.length ?? 0;
  const topProject = data?.projects?.[0]?.projectName ?? "—";

  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-white mb-4">Claude Sessions Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <KPI label="Total Sessions" value={String(totalSessions)} loading={loading} />
        <KPI label="Total Tokens" value={formatTokenCount(totalTokens)} loading={loading} />
        <KPI label="Active Projects" value={String(activeProjects)} loading={loading} />
        <KPI label="Active Days" value={String(activeDays)} loading={loading} />
        <KPI
          label="Top Project"
          value={topProject}
          loading={loading}
          className="col-span-2 md:col-span-1"
        />
      </div>
    </div>
  );
}
