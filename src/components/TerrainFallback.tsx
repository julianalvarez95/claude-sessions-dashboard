"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { DayAggregate, ProjectAggregate } from "@/lib/types";

const PROJECT_COLORS = [
  "#22c55e", "#3b82f6", "#a855f7", "#f59e0b", "#ef4444",
  "#06b6d4", "#ec4899",
];

type TerrainFallbackProps = {
  days: DayAggregate[];
  projects: ProjectAggregate[];
};

export function TerrainFallback({ days, projects }: TerrainFallbackProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    const last30 = days.slice(-30);
    const width = 600;
    const height = 200;
    const margin = { top: 10, right: 10, bottom: 30, left: 50 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleBand()
      .domain(last30.map((d) => d.date))
      .range([0, innerW])
      .padding(0.1);

    const maxTokens = d3.max(last30, (d) => d.totalTokens) ?? 1;
    const y = d3.scaleLinear().domain([0, maxTokens]).range([innerH, 0]);

    // Stacked bars: divide each day's tokens equally among active projects
    last30.forEach((day) => {
      const activeProjs = projects.filter((p) => day.projectKeys.includes(p.projectKey));
      if (activeProjs.length === 0) return;
      const tokensPerProj = day.totalTokens / activeProjs.length;
      let cumulY = 0;
      activeProjs.forEach((proj, i) => {
        const barH = innerH - y(tokensPerProj);
        g.append("rect")
          .attr("x", x(day.date) ?? 0)
          .attr("y", y(tokensPerProj * (i + 1) - cumulY) - (innerH - y(tokensPerProj)))
          .attr("width", x.bandwidth())
          .attr("height", Math.max(barH, 1))
          .attr("fill", PROJECT_COLORS[projects.indexOf(proj) % PROJECT_COLORS.length])
          .attr("fill-opacity", 0.8);
        cumulY += tokensPerProj;
      });
    });

    // Axes
    g.append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickValues(x.domain().filter((_, i) => i % 5 === 0)))
      .selectAll("text")
      .attr("fill", "#9ca3af")
      .attr("font-size", 9);

    g.append("g")
      .call(d3.axisLeft(y).ticks(4).tickFormat((d) => `${(+d / 1000).toFixed(0)}k`))
      .selectAll("text")
      .attr("fill", "#9ca3af")
      .attr("font-size", 9);

    svg.selectAll(".domain,.tick line").attr("stroke", "#374151");
  }, [days, projects]);

  return (
    <div>
      <p className="text-xs text-gray-500 mb-2">WebGL unavailable — showing 2D fallback</p>
      <svg ref={svgRef} className="w-full" style={{ height: 200 }} />
    </div>
  );
}
