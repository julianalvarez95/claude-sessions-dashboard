// ─── Raw JSONL line types ──────────────────────────────────────────────────

export type RawContentBlock = { type: "text"; text: string } | { type: string; [key: string]: unknown };

export type RawMessageUsage = {
  input_tokens?: number;
  output_tokens?: number;
  cache_creation_input_tokens?: number;
  cache_read_input_tokens?: number;
};

export type RawUserLine = {
  type: "user";
  sessionId?: string;
  cwd?: string;
  timestamp?: string;
  isMeta?: boolean;
  isSidechain?: boolean;
  message: {
    role: "user";
    content: string | RawContentBlock[];
  };
  uuid?: string;
};

export type RawAssistantLine = {
  type: "assistant";
  sessionId?: string;
  cwd?: string;
  timestamp?: string;
  message: {
    role: "assistant";
    usage?: RawMessageUsage;
    content?: string | RawContentBlock[];
  };
  uuid?: string;
};

export type RawSystemLine = {
  type: "system";
  subtype?: string;
  durationMs?: number;
  sessionId?: string;
  timestamp?: string;
  [key: string]: unknown;
};

export type RawLine =
  | RawUserLine
  | RawAssistantLine
  | RawSystemLine
  | { type: string; [key: string]: unknown };

// ─── Domain types ──────────────────────────────────────────────────────────

export type ParsedSession = {
  sessionId: string;
  projectPath: string;
  projectKey: string;
  projectName: string;
  startedAt: string | null;
  endedAt: string | null;
  durationMs: number | null;
  messageCount: number;
  firstPrompt: string | null;
  lastPrompt: string | null;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  sourceFile: string;
  parseWarnings: string[];
};

export type ProjectAggregate = {
  projectKey: string;
  projectName: string;
  projectPath: string;
  status: "active" | "inactive" | "abandoned";
  totalSessions: number;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  firstSeenAt: string | null;
  lastSeenAt: string | null;
  activeDays: number;
  avgTokensPerSession: number;
};

export type DayAggregate = {
  date: string; // YYYY-MM-DD
  totalTokens: number;
  sessionCount: number;
  projectKeys: string[];
};

export type WeeklySummary = {
  weekStart: string; // YYYY-MM-DD
  weekEnd: string;
  totalSessions: number;
  totalTokens: number;
  activeProjects: number;
  topProject: string | null;
  highlights: string[];
  markdown: string;
};

// ─── API shapes ────────────────────────────────────────────────────────────

export type SessionsMeta = {
  totalFiles: number;
  warningCount: number;
  corruptedFileCount: number;
  source: "real" | "mock";
  generatedAt: string;
};

export type SessionsResponse = {
  meta: SessionsMeta;
  sessions: ParsedSession[];
  projects: ProjectAggregate[];
  days: DayAggregate[];
};

export type SummaryResponse = {
  summary: WeeklySummary;
};

// ─── UI state ──────────────────────────────────────────────────────────────

export type FilterState = {
  source: "real" | "mock";
  from: string | null; // YYYY-MM-DD
  to: string | null;
  projectKey: string | null;
  status: "active" | "inactive" | "abandoned" | null;
};
