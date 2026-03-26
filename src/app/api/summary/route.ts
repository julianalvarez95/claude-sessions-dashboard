import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import os from "os";
import path from "path";
import { findJsonlFiles, parseFile } from "@/lib/parser";
import { buildProjectAggregates } from "@/lib/aggregations";
import { generateMockSessions } from "@/lib/mock-data";
import { buildWeeklySummary } from "@/lib/summary";
import { SummaryResponse } from "@/lib/types";

function resolveSessionsDir(): string {
  const custom = process.env.CLAUDE_SESSIONS_PATH;
  if (custom && custom.trim()) return custom.trim();
  return path.join(os.homedir(), ".claude", "projects");
}

function getWeekStart(req: NextRequest): string {
  const param = req.nextUrl.searchParams.get("weekStart");
  if (param) return param;
  // Default to most recent Monday
  const now = new Date();
  const day = now.getUTCDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setUTCDate(now.getUTCDate() + diff);
  return monday.toISOString().slice(0, 10);
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = req.nextUrl;
  const source = searchParams.get("source");
  const weekStart = getWeekStart(req);

  const useMock = source === "mock";

  let sessions = useMock ? generateMockSessions() : [];

  if (!useMock) {
    const sessionsDir = resolveSessionsDir();
    let files: string[] = [];
    try {
      files = findJsonlFiles(sessionsDir);
    } catch {
      sessions = generateMockSessions();
    }

    if (files.length > 0) {
      for (const f of files) {
        try {
          const content = fs.readFileSync(f, "utf-8");
          sessions.push(parseFile(f, content));
        } catch {
          // Skip corrupted files
        }
      }
    } else {
      sessions = generateMockSessions();
    }
  }

  const projects = buildProjectAggregates(sessions);
  const summary = buildWeeklySummary(weekStart, sessions, projects);

  const response: SummaryResponse = { summary };
  return NextResponse.json(response);
}
