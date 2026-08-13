"use client";

import { useEffect, useState, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import { SummaryResponse } from "@/lib/types";

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

function toISO(d: Date) {
  return d.toISOString().slice(0, 10);
}

type WeeklySummaryProps = {
  source: "real" | "mock";
};

export function WeeklySummary({ source }: WeeklySummaryProps) {
  const [weekStart, setWeekStart] = useState(() => toISO(getMonday(new Date())));
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const load = useCallback(
    (ws: string) => {
      setLoading(true);
      fetch(`/api/summary?source=${source}&weekStart=${ws}`)
        .then((r) => r.json() as Promise<SummaryResponse>)
        .then(setData)
        .catch(console.error)
        .finally(() => setLoading(false));
    },
    [source]
  );

  useEffect(() => {
    load(weekStart);
  }, [weekStart, load]);

  function shiftWeek(delta: number) {
    const d = new Date(weekStart + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + delta * 7);
    setWeekStart(toISO(d));
  }

  function copy() {
    if (!data?.summary.markdown) return;
    navigator.clipboard.writeText(data.summary.markdown).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 p-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-4">
        <h2 className="text-sm font-semibold text-gray-300">Weekly Summary</h2>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <button
            onClick={() => shiftWeek(-1)}
            className="text-gray-400 hover:text-white px-2 py-1 text-sm"
          >
            ← Prev
          </button>
          <span className="text-xs text-gray-400">{weekStart}</span>
          <button
            onClick={() => shiftWeek(1)}
            className="text-gray-400 hover:text-white px-2 py-1 text-sm"
          >
            Next →
          </button>
          <button
            onClick={copy}
            className="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded border border-gray-600 transition-colors"
          >
            {copied ? "✓ Copied!" : "Copy MD"}
          </button>
        </div>
      </div>
      {loading ? (
        <div className="text-gray-500 text-sm">Loading…</div>
      ) : data?.summary ? (
        <div className="prose prose-invert prose-sm max-w-none text-gray-300">
          <ReactMarkdown>{data.summary.markdown}</ReactMarkdown>
        </div>
      ) : (
        <div className="text-gray-500 text-sm">No data.</div>
      )}
    </div>
  );
}
