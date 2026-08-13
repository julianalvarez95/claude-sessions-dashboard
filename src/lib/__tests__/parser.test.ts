import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { parseFile, extractTextFromContent } from "../parser";

const fix = (name: string) =>
  path.resolve(__dirname, "../__fixtures__", name);

const readFix = (name: string) =>
  fs.readFileSync(fix(name), "utf-8");

describe("extractTextFromContent", () => {
  it("handles string content", () => {
    expect(extractTextFromContent("Hello world")).toBe("Hello world");
  });

  it("handles block array", () => {
    expect(
      extractTextFromContent([{ type: "text", text: "Hello" }, { type: "text", text: "world" }])
    ).toBe("Hello world");
  });

  it("skips non-text blocks", () => {
    expect(
      extractTextFromContent([{ type: "image", data: "abc" }, { type: "text", text: "hi" }])
    ).toBe("hi");
  });
});

describe("parseFile - valid session", () => {
  const filePath = fix("valid-session.jsonl");
  const content = readFix("valid-session.jsonl");
  const session = parseFile(filePath, content);

  it("extracts sessionId", () => {
    expect(session.sessionId).toBe("abc-123");
  });

  it("extracts projectPath from cwd", () => {
    expect(session.projectPath).toBe("/Users/test/my-project");
  });

  it("extracts projectName", () => {
    expect(session.projectName).toBe("my-project");
  });

  it("sums tokens correctly", () => {
    // line 2: input=100, cache_creation=50, cache_read=30, output=200 → input=180, output=200
    // line 5: input=150, cache_creation=0, cache_read=80, output=300 → input=230, output=300
    expect(session.inputTokens).toBe(180 + 230);
    expect(session.outputTokens).toBe(200 + 300);
    expect(session.totalTokens).toBe(session.inputTokens + session.outputTokens);
  });

  it("sums durationMs from turn_duration records", () => {
    expect(session.durationMs).toBe(5000 + 3000);
  });

  it("extracts firstPrompt", () => {
    expect(session.firstPrompt).toBe("Help me build a REST API");
  });

  it("extracts lastPrompt", () => {
    expect(session.lastPrompt).toBe("Can you add authentication?");
  });

  it("sets startedAt and endedAt", () => {
    expect(session.startedAt).toBeTruthy();
    expect(session.endedAt).toBeTruthy();
  });

  it("has no parse warnings", () => {
    expect(session.parseWarnings).toHaveLength(0);
  });
});

describe("parseFile - no sessionId", () => {
  const filePath = fix("no-session-id.jsonl");
  const content = readFix("no-session-id.jsonl");
  const session = parseFile(filePath, content);

  it("falls back sessionId to filename", () => {
    expect(session.sessionId).toBe("no-session-id");
  });

  it("extracts project from cwd even without sessionId", () => {
    expect(session.projectPath).toBe("/Users/test/other-project");
  });
});

describe("parseFile - corrupt lines", () => {
  const filePath = fix("corrupt-lines.jsonl");
  const content = readFix("corrupt-lines.jsonl");
  const session = parseFile(filePath, content);

  it("skips invalid lines with warnings", () => {
    expect(session.parseWarnings.length).toBeGreaterThanOrEqual(2);
  });

  it("still extracts valid prompts", () => {
    expect(session.firstPrompt).toBe("First valid prompt");
    expect(session.lastPrompt).toBe("Second valid prompt after corrupt lines");
  });

  it("does not abort — has a sessionId", () => {
    expect(session.sessionId).toBe("corrupt-session");
  });
});

describe("parseFile - zero tokens", () => {
  const filePath = fix("zero-tokens.jsonl");
  const content = readFix("zero-tokens.jsonl");
  const session = parseFile(filePath, content);

  it("defaults to 0 tokens when usage is missing", () => {
    expect(session.inputTokens).toBe(0);
    expect(session.outputTokens).toBe(0);
    expect(session.totalTokens).toBe(0);
  });

  it("still extracts the prompt", () => {
    expect(session.firstPrompt).toBe("A prompt with no token data");
  });
});

describe("parseFile - empty session", () => {
  const filePath = fix("empty-session.jsonl");
  const content = readFix("empty-session.jsonl");
  const session = parseFile(filePath, content);

  it("returns a session even with no user messages", () => {
    expect(session).toBeDefined();
    expect(session.firstPrompt).toBeNull();
    expect(session.messageCount).toBe(0);
  });
});

describe("parseFile - synthetic slash-command messages", () => {
  const filePath = fix("command-message.jsonl");
  const content = readFix("command-message.jsonl");
  const session = parseFile(filePath, content);

  it("filters out <command-name>-led messages regardless of tag order", () => {
    expect(session.firstPrompt).toBe("Help me refactor this function");
    expect(session.lastPrompt).toBe("Looks good, ship it");
  });

  it("filters out <local-command-stdout> and <bash-input>/<bash-stdout> tool output", () => {
    expect(session.lastPrompt).toBe("Looks good, ship it");
    expect(session.lastPrompt).not.toContain("local-command-stdout");
  });

  it("does not count synthetic command/tool-output messages toward messageCount", () => {
    expect(session.messageCount).toBe(2);
  });
});

describe("parseFile - timestamp fallback duration", () => {
  const noTurnDuration = [
    JSON.stringify({
      type: "user",
      sessionId: "ts-test",
      cwd: "/tmp/proj",
      timestamp: "2026-01-01T10:00:00.000Z",
      isMeta: false,
      isSidechain: false,
      message: { role: "user", content: "hi" },
    }),
    JSON.stringify({
      type: "assistant",
      sessionId: "ts-test",
      timestamp: "2026-01-01T10:00:30.000Z",
      message: { role: "assistant", usage: { input_tokens: 10, output_tokens: 20 } },
    }),
  ].join("\n");

  const session = parseFile("/tmp/proj/ts-test.jsonl", noTurnDuration);

  it("falls back to timestamp range when no turn_duration", () => {
    expect(session.durationMs).toBe(30_000);
  });
});
