"use client";

import { useState, useEffect, useCallback } from "react";
import { FilterState, SessionsResponse } from "@/lib/types";

type UseSessionsResult = {
  data: SessionsResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
};

export function useSessions(filters: FilterState): UseSessionsResult {
  const [data, setData] = useState<SessionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refetch = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    params.set("source", filters.source);
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    if (filters.projectKey) params.set("projectKey", filters.projectKey);
    if (filters.status) params.set("status", filters.status);

    fetch(`/api/sessions?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SessionsResponse>;
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unknown error");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [filters.source, filters.from, filters.to, filters.projectKey, filters.status, tick]);

  return { data, loading, error, refetch };
}
