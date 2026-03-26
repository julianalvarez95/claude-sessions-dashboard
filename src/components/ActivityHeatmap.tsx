"use client";

import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { DayAggregate } from "@/lib/types";

type TooltipState = {
  x: number;
  y: number;
  date: string;
  tokens: number;
  sessions: number;
} | null;

type ActivityHeatmapProps = {
  days: DayAggregate[];
};

const DAYS_SHOWN = 90;

export function ActivityHeatmap({ days }: ActivityHeatmapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;
    const width = containerRef.current.clientWidth || 700;
    const cellSize = Math.max(10, Math.floor((width - 48) / DAYS_SHOWN));
    const height = cellSize + 24;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("width", width).attr("height", height);

    const now = new Date();
    const dates: Date[] = [];
    for (let i = DAYS_SHOWN - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setUTCDate(d.getUTCDate() - i);
      dates.push(d);
    }

    const byDate = new Map(days.map((d) => [d.date, d]));
    const maxTokens = d3.max(days, (d) => d.totalTokens) ?? 1;

    const colorScale = d3.scaleSequential(d3.interpolateGreens).domain([0, maxTokens]);

    // Month labels
    const monthGroup = svg.append("g").attr("transform", `translate(0, 0)`);
    let lastMonth = -1;
    dates.forEach((date, i) => {
      const m = date.getUTCMonth();
      if (m !== lastMonth) {
        lastMonth = m;
        monthGroup
          .append("text")
          .attr("x", i * cellSize)
          .attr("y", 10)
          .attr("font-size", 9)
          .attr("fill", "#9ca3af")
          .text(date.toLocaleString("en-US", { month: "short" }));
      }
    });

    // Cells
    const cellGroup = svg.append("g").attr("transform", `translate(0, 14)`);
    dates.forEach((date, i) => {
      const iso = date.toISOString().slice(0, 10);
      const day = byDate.get(iso);
      const tokens = day?.totalTokens ?? 0;

      cellGroup
        .append("rect")
        .attr("x", i * cellSize)
        .attr("y", 0)
        .attr("width", cellSize - 1)
        .attr("height", cellSize - 1)
        .attr("rx", 2)
        .attr("fill", tokens > 0 ? colorScale(tokens) : "#1f2937")
        .style("cursor", "pointer")
        .on("mouseenter", (event: MouseEvent) => {
          const rect = (event.target as SVGRectElement).getBoundingClientRect();
          setTooltip({
            x: rect.left + rect.width / 2,
            y: rect.top,
            date: iso,
            tokens,
            sessions: day?.sessionCount ?? 0,
          });
        })
        .on("mouseleave", () => setTooltip(null));
    });
  }, [days]);

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 p-4 mb-6">
      <h2 className="text-sm font-semibold text-gray-300 mb-3">Activity — last 90 days</h2>
      <div ref={containerRef} className="w-full overflow-hidden">
        <svg ref={svgRef} />
      </div>
      {tooltip && (
        <div
          style={{ position: "fixed", left: tooltip.x, top: tooltip.y - 52, pointerEvents: "none", transform: "translateX(-50%)" }}
          className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs text-white shadow-lg z-50"
        >
          <div className="font-semibold">{tooltip.date}</div>
          <div>{tooltip.tokens.toLocaleString()} tokens · {tooltip.sessions} session(s)</div>
        </div>
      )}
    </div>
  );
}
