"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FilterState, ProjectAggregate } from "@/lib/types";

type FiltersBarProps = {
  filters: FilterState;
  projects: ProjectAggregate[];
  onFiltersChange: (next: FilterState) => void;
  loading: boolean;
};

export function FiltersBar({ filters, projects, onFiltersChange, loading }: FiltersBarProps) {
  const [hidePrompts, setHidePrompts] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("hidePrompts");
    if (stored === "true") setHidePrompts(true);
  }, []);

  function toggleHidePrompts() {
    const next = !hidePrompts;
    setHidePrompts(next);
    localStorage.setItem("hidePrompts", String(next));
    window.dispatchEvent(new CustomEvent("hidePromptsChange", { detail: next }));
  }

  function set(patch: Partial<FilterState>) {
    onFiltersChange({ ...filters, ...patch });
  }

  function reset() {
    onFiltersChange({ source: filters.source, from: null, to: null, projectKey: null, status: null });
  }

  return (
    <div className="flex flex-wrap items-center gap-3 mb-6 p-3 bg-gray-900 rounded-lg border border-gray-700">
      {/* Source toggle */}
      <div className="flex rounded-md overflow-hidden border border-gray-600">
        <button
          className={`px-3 py-1.5 text-sm font-medium transition-colors ${
            filters.source === "real"
              ? "bg-green-700 text-white"
              : "bg-gray-800 text-gray-400 hover:bg-gray-700"
          }`}
          onClick={() => set({ source: "real" })}
          disabled={loading}
        >
          Real
        </button>
        <button
          className={`px-3 py-1.5 text-sm font-medium transition-colors ${
            filters.source === "mock"
              ? "bg-blue-700 text-white"
              : "bg-gray-800 text-gray-400 hover:bg-gray-700"
          }`}
          onClick={() => set({ source: "mock" })}
          disabled={loading}
        >
          Mock
        </button>
      </div>

      {/* From date */}
      <div className="flex items-center gap-1.5">
        <label className="text-xs text-gray-400">From</label>
        <input
          type="date"
          value={filters.from ?? ""}
          onChange={(e) => set({ from: e.target.value || null })}
          className="bg-gray-800 border border-gray-600 text-white text-sm rounded px-2 py-1 focus:outline-none focus:border-green-500"
        />
      </div>

      {/* To date */}
      <div className="flex items-center gap-1.5">
        <label className="text-xs text-gray-400">To</label>
        <input
          type="date"
          value={filters.to ?? ""}
          onChange={(e) => set({ to: e.target.value || null })}
          className="bg-gray-800 border border-gray-600 text-white text-sm rounded px-2 py-1 focus:outline-none focus:border-green-500"
        />
      </div>

      {/* Project filter */}
      <Select
        value={filters.projectKey ?? "all"}
        onValueChange={(v) => set({ projectKey: v === "all" ? null : v })}
      >
        <SelectTrigger className="w-44 bg-gray-800 border-gray-600 text-white text-sm">
          <SelectValue placeholder="All projects" />
        </SelectTrigger>
        <SelectContent className="bg-gray-800 border-gray-600 text-white">
          <SelectItem value="all">All projects</SelectItem>
          {projects.map((p) => (
            <SelectItem key={p.projectKey} value={p.projectKey}>
              {p.projectName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Status filter */}
      <Select
        value={filters.status ?? "all"}
        onValueChange={(v) =>
          set({ status: v === "all" ? null : (v as FilterState["status"]) })
        }
      >
        <SelectTrigger className="w-36 bg-gray-800 border-gray-600 text-white text-sm">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent className="bg-gray-800 border-gray-600 text-white">
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="inactive">Inactive</SelectItem>
          <SelectItem value="abandoned">Abandoned</SelectItem>
        </SelectContent>
      </Select>

      {/* Reset */}
      <Button
        variant="outline"
        size="sm"
        onClick={reset}
        className="border-gray-600 text-gray-300 hover:bg-gray-700 text-xs"
      >
        Reset
      </Button>

      {/* Hide prompts toggle (privacy) */}
      <button
        onClick={toggleHidePrompts}
        className={`ml-auto text-xs px-3 py-1.5 rounded border transition-colors ${
          hidePrompts
            ? "border-orange-600 text-orange-400 bg-orange-900/20"
            : "border-gray-600 text-gray-400 hover:bg-gray-700"
        }`}
        title="Toggle prompt visibility (prompts may contain sensitive data)"
      >
        {hidePrompts ? "🔒 Prompts hidden" : "👁 Show prompts"}
      </button>
    </div>
  );
}
