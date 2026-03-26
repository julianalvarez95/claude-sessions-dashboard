import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import os from "os";
import path from "path";
import { findJsonlFiles, parseFile } from "@/lib/parser";
import { buildProjectAggregates, buildDayAggregates, filterSessions, filterByStatus } from "@/lib/aggregations";
import { generateMockSessions } from "@/lib/mock-data";
import { parseCache, buildCacheKey } from "@/lib/cache";
import { ParsedSession, SessionsResponse, FilterState } from "@/lib/types";

function resolveSessionsDir(): string {
  const custom = process.env.CLAUDE_SESSIONS_PATH;
  if (custom && custom.trim()) return custom.trim();
  return path.join(os.homedir(), ".claude", "projects");
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = req.nextUrl;
  const source = searchParams.get("source");
  const from = searchParams.get("from") ?? null;
  const to = searchParams.get("to") ?? null;
  const projectKey = searchParams.get("projectKey") ?? null;
  const status = (searchParams.get("status") as FilterState["status"]) ?? null;

  // --- Mock mode ---
  const useMock =
    source === "mock" ||
    (source !== "real" && !process.env.CLAUDE_SESSIONS_PATH && !fs.existsSync(resolveSessionsDir()));

  if (source === "mock" || useMock) {
    const allSessions = generateMockSessions();
    let sessions = filterSessions(allSessions, { from, to, projectKey });
    const projects = buildProjectAggregates(allSessions);
    if (status) {
      sessions = filterByStatus(sessions, projects, status);
    }
    const days = buildDayAggregates(allSessions);
    const response: SessionsResponse = {
      meta: {
        totalFiles: allSessions.length,
        warningCount: 0,
        corruptedFileCount: 0,
        source: "mock",
        generatedAt: new Date().toISOString(),
      },
      sessions,
      projects,
      days,
    };
    return NextResponse.json(response);
  }

  // --- Real mode ---
  const sessionsDir = resolveSessionsDir();

  let files: string[];
  try {
    files = findJsonlFiles(sessionsDir);
  } catch {
    // Directory not found — fall back to mock
    return redirectToMock(req);
  }

  if (files.length === 0) {
    return redirectToMock(req);
  }

  // Build cache key from mtimes
  const mtimes = files.map((f) => {
    try {
      return fs.statSync(f).mtimeMs;
    } catch {
      return 0;
    }
  });
  const cacheKey = buildCacheKey(files, mtimes);

  let allSessions = parseCache.get(cacheKey) as ParsedSession[] | undefined;
  let warningCount = 0;
  let corruptedFileCount = 0;

  if (!allSessions) {
    allSessions = [];
    for (const f of files) {
      let content: string;
      try {
        content = fs.readFileSync(f, "utf-8");
      } catch {
        corruptedFileCount++;
        continue;
      }
      try {
        const session = parseFile(f, content);
        warningCount += session.parseWarnings.length;
        allSessions.push(session);
      } catch {
        corruptedFileCount++;
      }
    }
    parseCache.set(cacheKey, allSessions);
  }

  let sessions = filterSessions(allSessions, { from, to, projectKey });
  const projects = buildProjectAggregates(allSessions);
  if (status) {
    sessions = filterByStatus(sessions, projects, status);
  }
  const days = buildDayAggregates(allSessions);

  const response: SessionsResponse = {
    meta: {
      totalFiles: files.length,
      warningCount,
      corruptedFileCount,
      source: "real",
      generatedAt: new Date().toISOString(),
    },
    sessions,
    projects,
    days,
  };

  return NextResponse.json(response);
}

function redirectToMock(req: NextRequest): NextResponse {
  const url = req.nextUrl.clone();
  url.searchParams.set("source", "mock");
  return NextResponse.redirect(url);
}
