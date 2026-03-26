"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ParsedSession } from "@/lib/types";
import { formatTokenCount, formatDuration, truncate, formatDate } from "@/lib/utils";

const STATUS_VARIANT: Record<string, string> = {
  active: "bg-green-900/50 text-green-300 border-green-700",
  inactive: "bg-yellow-900/50 text-yellow-300 border-yellow-700",
  abandoned: "bg-gray-800 text-gray-400 border-gray-600",
};

type SessionCardProps = {
  session: ParsedSession;
  projectStatus?: "active" | "inactive" | "abandoned";
};

export function SessionCard({ session, projectStatus = "active" }: SessionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [hidePrompts, setHidePrompts] = useState(false);

  useEffect(() => {
    setHidePrompts(localStorage.getItem("hidePrompts") === "true");
    function onHideChange(e: Event) {
      setHidePrompts((e as CustomEvent<boolean>).detail);
    }
    window.addEventListener("hidePromptsChange", onHideChange);
    return () => window.removeEventListener("hidePromptsChange", onHideChange);
  }, []);

  const promptText = session.firstPrompt
    ? hidePrompts
      ? "• • • • • • • • •"
      : truncate(session.firstPrompt, 140)
    : "No prompt recorded";

  return (
    <Card className="bg-gray-900 border-gray-700 hover:border-gray-500 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-green-400 truncate max-w-[160px]">
            {session.projectName}
          </span>
          <span className={`text-xs px-1.5 py-0.5 rounded border ${STATUS_VARIANT[projectStatus]}`}>
            {projectStatus}
          </span>
        </div>
        <p className="text-sm text-gray-300 mb-3 leading-relaxed">{promptText}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
          <span>{formatDate(session.startedAt)}</span>
          <span>{formatDuration(session.durationMs)}</span>
          <span>{formatTokenCount(session.totalTokens)} tokens</span>
          <span>{session.messageCount} msg</span>
        </div>
        {expanded && (
          <div className="mt-3 pt-3 border-t border-gray-700 text-xs text-gray-400 space-y-2">
            {session.lastPrompt && session.lastPrompt !== session.firstPrompt && (
              <div>
                <span className="text-gray-500">Last prompt: </span>
                {hidePrompts ? "• • • • •" : truncate(session.lastPrompt, 200)}
              </div>
            )}
            <div className="font-mono text-gray-600">{session.sessionId}</div>
          </div>
        )}
        <button
          onClick={() => setExpanded((e) => !e)}
          className="mt-2 text-xs text-gray-500 hover:text-gray-300 transition-colors"
        >
          {expanded ? "▲ less" : "▼ more"}
        </button>
      </CardContent>
    </Card>
  );
}
