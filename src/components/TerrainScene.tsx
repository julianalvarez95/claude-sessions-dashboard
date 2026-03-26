"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import { DayAggregate, ProjectAggregate } from "@/lib/types";
import { useMemo } from "react";

type TerrainSceneProps = {
  days: DayAggregate[];
  projects: ProjectAggregate[];
};

function Bar({
  x,
  z,
  height,
  color,
}: {
  x: number;
  z: number;
  height: number;
  color: string;
}) {
  return (
    <mesh position={[x, height / 2, z]}>
      <boxGeometry args={[0.8, Math.max(height, 0.05), 0.8]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

const PROJECT_COLORS = [
  "#22c55e", "#3b82f6", "#a855f7", "#f59e0b", "#ef4444",
  "#06b6d4", "#ec4899",
];

export default function TerrainScene({ days, projects }: TerrainSceneProps) {
  const { bars, maxVal } = useMemo(() => {
    const last30 = days.slice(-30);
    const maxVal = Math.max(...last30.map((d) => d.totalTokens), 1);
    const bars: { x: number; z: number; height: number; color: string }[] = [];

    last30.forEach((day, xi) => {
      projects.forEach((proj, zi) => {
        const hasActivity = day.projectKeys.includes(proj.projectKey);
        if (!hasActivity) return;
        const tokensForProj = hasActivity
          ? (day.totalTokens / (day.projectKeys.length || 1))
          : 0;
        const height = (tokensForProj / maxVal) * 5;
        bars.push({
          x: xi - last30.length / 2,
          z: zi - projects.length / 2,
          height,
          color: PROJECT_COLORS[zi % PROJECT_COLORS.length],
        });
      });
    });

    return { bars, maxVal };
  }, [days, projects]);

  return (
    <Canvas
      camera={{ position: [0, 10, 20], fov: 50 }}
      style={{ height: 320, background: "#111827", borderRadius: 8 }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} />
      <OrbitControls enableDamping dampingFactor={0.1} />
      {bars.map((b, i) => (
        <Bar key={i} x={b.x} z={b.z} height={b.height} color={b.color} />
      ))}
      <gridHelper args={[40, 40, "#374151", "#1f2937"]} />
    </Canvas>
  );
}
