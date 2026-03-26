import { ParsedSession } from "./types";

/** Simple seeded pseudo-random number generator (mulberry32). */
function makePrng(seed: number) {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROJECTS = [
  { path: "/Users/mock/projects/shop-backend", name: "shop-backend", key: "users-mock-projects-shop-backend", daysAgo: 2 },
  { path: "/Users/mock/projects/ai-assistant", name: "ai-assistant", key: "users-mock-projects-ai-assistant", daysAgo: 1 },
  { path: "/Users/mock/projects/design-system", name: "design-system", key: "users-mock-projects-design-system", daysAgo: 5 },
  { path: "/Users/mock/projects/data-pipeline", name: "data-pipeline", key: "users-mock-projects-data-pipeline", daysAgo: 15 },
  { path: "/Users/mock/projects/mobile-app", name: "mobile-app", key: "users-mock-projects-mobile-app", daysAgo: 22 },
  { path: "/Users/mock/projects/old-monolith", name: "old-monolith", key: "users-mock-projects-old-monolith", daysAgo: 45 },
  { path: "/Users/mock/projects/legacy-api", name: "legacy-api", key: "users-mock-projects-legacy-api", daysAgo: 60 },
];

const PROMPT_TEMPLATES = [
  "Help me implement a REST endpoint for {feature}",
  "Debug why {feature} is not working correctly",
  "Refactor the {feature} module for better performance",
  "Add unit tests for {feature}",
  "How do I integrate {feature} with the existing system?",
  "Explain this error in the {feature} component",
  "Create a migration script for {feature}",
  "Optimize the database queries in {feature}",
  "Add authentication to {feature}",
  "Write documentation for {feature}",
];

const FEATURES = [
  "user authentication", "payment processing", "search functionality",
  "dashboard analytics", "email notifications", "file upload", "API rate limiting",
  "caching layer", "WebSocket integration", "OAuth flow", "data export",
  "logging system", "error handling", "CI/CD pipeline", "deployment script",
];

function pickTemplate(rng: () => number, features: string[]): string {
  const template = PROMPT_TEMPLATES[Math.floor(rng() * PROMPT_TEMPLATES.length)];
  const feature = features[Math.floor(rng() * features.length)];
  return template.replace("{feature}", feature);
}

export function generateMockSessions(today: Date = new Date()): ParsedSession[] {
  const rng = makePrng(0xdeadbeef);
  const sessions: ParsedSession[] = [];

  const todayMs = today.getTime();

  for (const proj of PROJECTS) {
    // Active projects get more sessions in recent days; abandoned get fewer
    const isActive = proj.daysAgo <= 7;
    const isInactive = proj.daysAgo > 7 && proj.daysAgo <= 30;
    const sessionCount = isActive ? 25 + Math.floor(rng() * 15) : isInactive ? 10 + Math.floor(rng() * 8) : 3 + Math.floor(rng() * 4);

    for (let i = 0; i < sessionCount; i++) {
      // Spread sessions over 90 days, weighted towards recent for active projects
      let daysBack: number;
      if (isActive) {
        daysBack = Math.floor(rng() * 30); // last 30 days
      } else if (isInactive) {
        daysBack = 8 + Math.floor(rng() * 22); // 8-30 days ago
      } else {
        daysBack = 31 + Math.floor(rng() * 59); // 31-90 days ago
      }

      const startMs = todayMs - daysBack * 86_400_000 - Math.floor(rng() * 86_400_000);
      const durationMs = (2 + Math.floor(rng() * 45)) * 60_000; // 2-47 mins
      const endMs = startMs + durationMs;

      const turns = 3 + Math.floor(rng() * 12); // 3-15 turns
      const inputTokens = Math.floor(5000 + rng() * 75000);
      const outputTokens = Math.floor(500 + rng() * 7500);

      const firstPrompt = pickTemplate(rng, FEATURES);
      const lastPrompt = turns > 1 ? pickTemplate(rng, FEATURES) : firstPrompt;

      sessions.push({
        sessionId: `mock-${proj.key}-${i}`,
        projectPath: proj.path,
        projectKey: proj.key,
        projectName: proj.name,
        startedAt: new Date(startMs).toISOString(),
        endedAt: new Date(endMs).toISOString(),
        durationMs,
        messageCount: turns,
        firstPrompt,
        lastPrompt,
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
        sourceFile: `/mock/${proj.key}/session-${i}.jsonl`,
        parseWarnings: [],
      });
    }
  }

  return sessions.sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? ""));
}
