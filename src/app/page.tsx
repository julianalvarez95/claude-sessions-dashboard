"use client";

import { useState, Component, ReactNode } from "react";
import { FilterState } from "@/lib/types";
import { useSessions } from "@/hooks/useSessions";
import { DashboardHeader } from "@/components/DashboardHeader";
import { FiltersBar } from "@/components/FiltersBar";
import { EmptyState } from "@/components/EmptyState";
import { ErrorBanner } from "@/components/ErrorBanner";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { ProjectTreemap } from "@/components/ProjectTreemap";
import { SessionGrid } from "@/components/SessionGrid";
import { WeeklySummary } from "@/components/WeeklySummary";
import { ProjectBubbleChart } from "@/components/ProjectBubbleChart";

const DEFAULT_FILTERS: FilterState = {
  source: "real",
  from: null,
  to: null,
  projectKey: null,
  status: null,
};

type EBState = { hasError: boolean; message: string };

class DashboardErrorBoundary extends Component<{ children: ReactNode }, EBState> {
  state: EBState = { hasError: false, message: "" };
  static getDerivedStateFromError(err: Error): EBState {
    return { hasError: true, message: err.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-red-400">
          Something went wrong: {this.state.message}
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Home() {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const { data, loading, error } = useSessions(filters);

  const isEmpty = !loading && data && data.sessions.length === 0 && !error;
  const hasNoRealData = isEmpty && filters.source === "real";

  function onProjectClick(projectKey: string) {
    setFilters((f) => ({ ...f, projectKey }));
  }

  return (
    <DashboardErrorBoundary>
      <main className="min-h-screen bg-gray-950 text-white p-4 md:p-8">
        <ErrorBanner
          warningCount={data?.meta.warningCount ?? 0}
          corruptedFileCount={data?.meta.corruptedFileCount ?? 0}
          error={error}
        />

        <DashboardHeader data={data} loading={loading} />

        <FiltersBar
          filters={filters}
          projects={data?.projects ?? []}
          onFiltersChange={setFilters}
          loading={loading}
        />

        {hasNoRealData ? (
          <EmptyState
            reason="no-data"
            onLoadMock={() => setFilters((f) => ({ ...f, source: "mock" }))}
          />
        ) : isEmpty ? (
          <EmptyState
            reason="no-match"
            onResetFilters={() =>
              setFilters({ source: filters.source, from: null, to: null, projectKey: null, status: null })
            }
          />
        ) : (
          <>
            <ActivityHeatmap days={data?.days ?? []} />
            <ProjectTreemap
              projects={data?.projects ?? []}
              onProjectClick={onProjectClick}
            />
            <ProjectBubbleChart projects={data?.projects ?? []} onProjectClick={onProjectClick} />
            <WeeklySummary source={filters.source} />
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-gray-300 mb-4">
                Sessions {data && `(${data.sessions.length})`}
              </h2>
              <SessionGrid
                sessions={data?.sessions ?? []}
                projects={data?.projects ?? []}
                loading={loading}
              />
            </div>
          </>
        )}
      </main>
    </DashboardErrorBoundary>
  );
}
