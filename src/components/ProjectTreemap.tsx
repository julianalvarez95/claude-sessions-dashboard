"use client";

import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { ProjectAggregate } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  active: "#22c55e",
  inactive: "#eab308",
  abandoned: "#6b7280",
};

type TooltipState = {
  x: number;
  y: number;
  project: ProjectAggregate;
} | null;

type ProjectTreemapProps = {
  projects: ProjectAggregate[];
  onProjectClick?: (projectKey: string) => void;
};

export function ProjectTreemap({ projects, onProjectClick }: ProjectTreemapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || projects.length === 0) return;
    const width = containerRef.current.clientWidth || 600;
    const height = 240;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("width", width).attr("height", height);

    type TreeNode = { children?: ProjectAggregate[]; totalTokens?: number };
    const root = d3
      .hierarchy<TreeNode>({ children: projects })
      .sum((d) => (d as unknown as ProjectAggregate).totalTokens ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    d3.treemap<TreeNode>().size([width, height]).padding(2)(root);

    const leaves = root.leaves() as unknown as d3.HierarchyRectangularNode<ProjectAggregate>[];

    const g = svg.append("g");

    leaves.forEach((leaf) => {
      const proj = leaf.data as ProjectAggregate;
      const w = leaf.x1 - leaf.x0;
      const h = leaf.y1 - leaf.y0;
      const area = w * h;

      const cell = g.append("g").attr("transform", `translate(${leaf.x0},${leaf.y0})`);

      cell
        .append("rect")
        .attr("width", w)
        .attr("height", h)
        .attr("fill", STATUS_COLORS[proj.status] ?? "#6b7280")
        .attr("fill-opacity", 0.7)
        .attr("rx", 3)
        .style("cursor", "pointer")
        .on("mouseenter", (event: MouseEvent) => {
          const rect = (event.target as SVGRectElement).getBoundingClientRect();
          setTooltip({ x: rect.left + rect.width / 2, y: rect.top, project: proj });
        })
        .on("mouseleave", () => setTooltip(null))
        .on("click", () => onProjectClick?.(proj.projectKey));

      if (area > 2000) {
        const fontSize = Math.min(13, w / 7);
        const maxChars = Math.max(3, Math.floor((w - 8) / (fontSize * 0.6)));
        const label =
          proj.projectName.length > maxChars
            ? proj.projectName.slice(0, Math.max(1, maxChars - 1)) + "…"
            : proj.projectName;

        cell
          .append("text")
          .attr("x", 4)
          .attr("y", 14)
          .attr("font-size", fontSize)
          .attr("fill", "white")
          .attr("pointer-events", "none")
          .text(label);
      }
    });
  }, [projects, onProjectClick]);

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 p-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3">
        <h2 className="text-sm font-semibold text-gray-300">Projects by Token Usage</h2>
        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <span key={status} className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: color }} />
              {status}
            </span>
          ))}
        </div>
      </div>
      <div ref={containerRef} className="w-full">
        <svg ref={svgRef} />
      </div>
      {tooltip && (
        <div
          style={{
            position: "fixed",
            left: tooltip.x,
            top: tooltip.y - 72,
            pointerEvents: "none",
            transform: "translateX(-50%)",
          }}
          className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-xs text-white shadow-lg z-50 min-w-max"
        >
          <div className="font-semibold mb-1">{tooltip.project.projectName}</div>
          <div>{tooltip.project.totalTokens.toLocaleString()} tokens · {tooltip.project.totalSessions} sessions</div>
          <div className="text-gray-400 capitalize">{tooltip.project.status}</div>
        </div>
      )}
    </div>
  );
}
