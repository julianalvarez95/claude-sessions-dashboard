"use client";

import { Suspense, lazy, Component, ReactNode, useEffect, useState } from "react";
import { DayAggregate, ProjectAggregate } from "@/lib/types";
import { TerrainFallback } from "./TerrainFallback";
import { Skeleton } from "@/components/ui/skeleton";

const TerrainScene = lazy(() => import("./TerrainScene"));

function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

type ErrorBoundaryState = { hasError: boolean };

class TerrainErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

type TerrainMapProps = {
  days: DayAggregate[];
  projects: ProjectAggregate[];
};

export function TerrainMap({ days, projects }: TerrainMapProps) {
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    setWebgl(isWebGLAvailable());
  }, []);

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 p-4 mb-6">
      <h2 className="text-sm font-semibold text-gray-300 mb-3">
        Activity Terrain — last 30 days
      </h2>
      {webgl === null ? (
        <Skeleton className="h-80 w-full bg-gray-800 rounded" />
      ) : !webgl ? (
        <TerrainFallback days={days} projects={projects} />
      ) : (
        <TerrainErrorBoundary fallback={<TerrainFallback days={days} projects={projects} />}>
          <Suspense fallback={<Skeleton className="h-80 w-full bg-gray-800 rounded" />}>
            <TerrainScene days={days} projects={projects} />
          </Suspense>
        </TerrainErrorBoundary>
      )}
    </div>
  );
}
