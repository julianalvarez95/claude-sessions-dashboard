import path from "path";
import fs from "fs";
import {
  RawLine,
  RawUserLine,
  RawAssistantLine,
  RawSystemLine,
  RawContentBlock,
  ParsedSession,
} from "./types";
import { slugify, decodeProjectPath, deriveProjectName } from "./project-classifier";

// UUID v4 pattern — used to skip subagent context directories
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuidDir(name: string): boolean {
  return UUID_RE.test(name);
}

/** Extract plain text from user message content (string or block array). */
export function extractTextFromContent(
  content: string | RawContentBlock[]
): string {
  if (typeof content === "string") return content;
  return content
    .filter((b): b is { type: "text"; text: string } => b.type === "text")
    .map((b) => b.text)
    .join(" ")
    .trim();
}

// Tag prefixes the Claude Code CLI uses for synthetic turns (slash commands,
// bash tool echoes, local command output) rather than text a person typed.
const SYNTHETIC_MESSAGE_PREFIXES = [
  "<command-message>",
  "<command_message>",
  "<bash-input>",
  "<bash-stdout>",
  "<bash-stderr>",
  "<local-command-stdout",
  "<local-command-stderr",
];

/** True for synthetic turns CLI tooling injects rather than text a person actually typed. */
function isCommandMessage(text: string): boolean {
  if (text.includes("<command-name>") || text.includes("<command_name>")) return true;
  return SYNTHETIC_MESSAGE_PREFIXES.some((prefix) => text.startsWith(prefix));
}

/** Parse a single .jsonl file content into a ParsedSession. */
export function parseFile(filePath: string, content: string): ParsedSession {
  const fileName = path.basename(filePath, ".jsonl");
  const warnings: string[] = [];

  const lines = content.split("\n").filter((l) => l.trim().length > 0);

  let sessionId: string | null = null;
  let projectPath: string | null = null;
  let timestamps: string[] = [];
  let inputTokens = 0;
  let outputTokens = 0;
  let durationMs = 0;
  const prompts: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    let raw: RawLine;
    try {
      raw = JSON.parse(lines[i]) as RawLine;
    } catch {
      warnings.push(`Line ${i + 1}: invalid JSON`);
      continue;
    }

    // Grab sessionId from first record that has it
    if (!sessionId && "sessionId" in raw && typeof raw.sessionId === "string") {
      sessionId = raw.sessionId;
    }

    // Authoritative project path: first cwd encountered
    if (!projectPath && "cwd" in raw && typeof raw.cwd === "string") {
      projectPath = raw.cwd;
    }

    if ("timestamp" in raw && typeof raw.timestamp === "string") {
      timestamps.push(raw.timestamp);
    }

    if (raw.type === "user") {
      const userLine = raw as RawUserLine;
      if (userLine.isMeta || userLine.isSidechain) continue;
      const text = extractTextFromContent(userLine.message.content);
      if (!text || isCommandMessage(text)) continue;
      prompts.push(text);
    } else if (raw.type === "assistant") {
      const assistantLine = raw as RawAssistantLine;
      const usage = assistantLine.message?.usage;
      if (usage) {
        inputTokens +=
          (usage.input_tokens ?? 0) +
          (usage.cache_creation_input_tokens ?? 0) +
          (usage.cache_read_input_tokens ?? 0);
        outputTokens += usage.output_tokens ?? 0;
      }
    } else if (raw.type === "system") {
      const sysLine = raw as RawSystemLine;
      if (sysLine.subtype === "turn_duration" && typeof sysLine.durationMs === "number") {
        durationMs += sysLine.durationMs;
      }
    }
  }

  // Fallbacks
  sessionId = sessionId ?? fileName;

  if (!projectPath) {
    // Fallback: decode from the parent directory name
    const parentDir = path.basename(path.dirname(filePath));
    projectPath = decodeProjectPath(parentDir);
    if (parentDir !== "-") {
      warnings.push(`No 'cwd' found; decoded project path from directory name`);
    }
  }

  const sortedTimestamps = [...timestamps].sort();
  const startedAt = sortedTimestamps[0] ?? null;
  const endedAt = sortedTimestamps[sortedTimestamps.length - 1] ?? null;

  // If no turn_duration records, fall back to timestamp range
  const effectiveDuration =
    durationMs > 0
      ? durationMs
      : startedAt && endedAt
      ? new Date(endedAt).getTime() - new Date(startedAt).getTime()
      : null;

  const projectKey = slugify(projectPath);
  const projectName = deriveProjectName(projectPath);

  return {
    sessionId,
    projectPath,
    projectKey,
    projectName,
    startedAt,
    endedAt,
    durationMs: effectiveDuration,
    messageCount: prompts.length,
    firstPrompt: prompts[0] ?? null,
    lastPrompt: prompts[prompts.length - 1] ?? null,
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    sourceFile: filePath,
    parseWarnings: warnings,
  };
}

/** Recursively find all .jsonl files in a directory, skipping UUID subdirs. */
export function findJsonlFiles(dir: string): string[] {
  const results: string[] = [];
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Skip UUID subdirectories (subagent contexts)
      if (!isUuidDir(entry.name)) {
        results.push(...findJsonlFiles(fullPath));
      }
    } else if (entry.isFile() && entry.name.endsWith(".jsonl")) {
      results.push(fullPath);
    }
  }

  return results;
}
