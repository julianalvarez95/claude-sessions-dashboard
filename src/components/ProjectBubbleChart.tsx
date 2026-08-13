"use client";

import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { ProjectAggregate } from "@/lib/types";
import { formatTokenCount } from "@/lib/utils";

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

type ProjectBubbleChartProps = {
  projects: ProjectAggregate[];
  onProjectClick?: (projectKey: string) => void;
};

const MARGIN = { top: 24, right: 24, bottom: 40, left: 56 };
const HEIGHT = 320;

export function ProjectBubbleChart({ projects, onProjectClick }: ProjectBubbleChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || projects.length === 0) return;

    const width = containerRef.current.clientWidth || 600;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("width", width).attr("height", HEIGHT);

    const maxSessions = d3.max(projects, (p) => p.totalSessions) ?? 1;
    const maxTokens = d3.max(projects, (p) => p.totalTokens) ?? 1;
    const maxActiveDays = d3.max(projects, (p) => p.activeDays) ?? 1;

    const xScale = d3
      .scaleLinear()
      .domain([0, maxSessions * 1.1])
      .range([MARGIN.left, width - MARGIN.right]);

    const yScale = d3
      .scaleLinear()
      .domain([0, maxTokens * 1.1])
      .range([HEIGHT - MARGIN.bottom, MARGIN.top]);

    // Radius range scales with container width so bubbles that are well
    // separated on desktop don't collide once the same domain is compressed
    // into a narrow mobile viewport.
    const maxR = Math.max(18, Math.min(40, width * 0.03));
    const minR = Math.max(6, Math.min(8, width * 0.006));
    const rScale = d3
      .scaleSqrt()
      .domain([0, maxActiveDays])
      .range([minR, maxR]);

    // Axes
    const xAxis = d3.axisBottom(xScale).ticks(5).tickFormat(d3.format("d"));
    const yAxis = d3.axisLeft(yScale).ticks(5).tickFormat((d) => formatTokenCount(d as number));

    svg
      .append("g")
      .attr("transform", `translate(0,${HEIGHT - MARGIN.bottom})`)
      .call(xAxis)
      .selectAll("text, line, path")
      .attr("stroke", "#6b7280")
      .attr("fill", "#6b7280");

    svg
      .append("g")
      .attr("transform", `translate(${MARGIN.left},0)`)
      .call(yAxis)
      .selectAll("text, line, path")
      .attr("stroke", "#6b7280")
      .attr("fill", "#6b7280");

    // Axis labels
    svg
      .append("text")
      .attr("x", (MARGIN.left + width - MARGIN.right) / 2)
      .attr("y", HEIGHT - 4)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .attr("fill", "#9ca3af")
      .text("Sessions");

    svg
      .append("text")
      .attr("transform", `rotate(-90)`)
      .attr("x", -(MARGIN.top + HEIGHT - MARGIN.bottom) / 2)
      .attr("y", 14)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .attr("fill", "#9ca3af")
      .text("Tokens");

    // Bubbles
    const bubbles = svg
      .append("g")
      .selectAll("g")
      .data(projects)
      .join("g")
      .attr("transform", (p) => `translate(${xScale(p.totalSessions)},${yScale(p.totalTokens)})`)
      .style("cursor", "pointer")
      .on("mouseenter", (event: MouseEvent, p: ProjectAggregate) => {
        const el = event.currentTarget as SVGGElement;
        const rect = el.getBoundingClientRect();
        setTooltip({ x: rect.left + rect.width / 2, y: rect.top, project: p });
      })
      .on("mouseleave", () => setTooltip(null))
      .on("click", (_: MouseEvent, p: ProjectAggregate) => onProjectClick?.(p.projectKey));

    bubbles
      .append("circle")
      .attr("r", 0)
      .attr("fill", (p) => STATUS_COLORS[p.status] ?? "#6b7280")
      .attr("fill-opacity", 0.75)
      .attr("stroke", (p) => STATUS_COLORS[p.status] ?? "#6b7280")
      .attr("stroke-width", 1.5)
      .transition()
      .duration(300)
      .ease(d3.easeElastic)
      .attr("r", (p) => rScale(p.activeDays));

    // Labels inside large bubbles, outside small ones
    bubbles.each(function (p) {
      const r = rScale(p.activeDays);
      const node = d3.select(this);
      const label = p.projectName.length > 12 ? p.projectName.slice(0, 11) + "…" : p.projectName;
      if (r > 20) {
        node
          .append("text")
          .attr("text-anchor", "middle")
          .attr("dominant-baseline", "middle")
          .attr("font-size", Math.min(11, r / 2.5))
          .attr("fill", "white")
          .attr("pointer-events", "none")
          .text(label);
      } else {
        node
          .append("text")
          .attr("text-anchor", "middle")
          .attr("y", r + 10)
          .attr("font-size", 9)
          .attr("fill", "#9ca3af")
          .attr("pointer-events", "none")
          .text(label);
      }
    });
  }, [projects, onProjectClick]);

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 p-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3">
        <h2 className="text-sm font-semibold text-gray-300">Projects — Sessions vs Tokens</h2>
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <span key={status} className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: color }} />
              {status}
            </span>
          ))}
          <span className="text-gray-500 whitespace-nowrap">· bubble size = active days</span>
        </div>
      </div>
      <div ref={containerRef} className="w-full overflow-hidden">
        <svg ref={svgRef} />
      </div>
      {tooltip && (
        <div
          style={{
            position: "fixed",
            left: tooltip.x,
            top: tooltip.y - 90,
            pointerEvents: "none",
            transform: "translateX(-50%)",
          }}
          className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-xs text-white shadow-lg z-50 min-w-max"
        >
          <div className="font-semibold mb-1">{tooltip.project.projectName}</div>
          <div>{tooltip.project.totalSessions} sessions · {formatTokenCount(tooltip.project.totalTokens)} tokens</div>
          <div>{tooltip.project.activeDays} active days</div>
          <div className="text-gray-400 capitalize mt-0.5">{tooltip.project.status}</div>
        </div>
      )}
    </div>
  );
}
