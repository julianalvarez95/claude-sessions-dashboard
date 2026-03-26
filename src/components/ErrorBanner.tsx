"use client";

import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";

type ErrorBannerProps = {
  warningCount: number;
  corruptedFileCount: number;
  error?: string | null;
};

export function ErrorBanner({ warningCount, corruptedFileCount, error }: ErrorBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  if (!error && warningCount === 0 && corruptedFileCount === 0) return null;

  return (
    <Alert className="bg-yellow-900/30 border-yellow-600/50 text-yellow-200 mb-4">
      <AlertDescription className="flex items-center justify-between">
        <span>
          {error && <span className="mr-2">⚠ {error}.</span>}
          {corruptedFileCount > 0 && (
            <span className="mr-2">{corruptedFileCount} file(s) could not be read.</span>
          )}
          {warningCount > 0 && (
            <span>{warningCount} parse warning(s) — some sessions may be incomplete.</span>
          )}
        </span>
        <button
          onClick={() => setDismissed(true)}
          className="ml-4 text-yellow-400 hover:text-yellow-200 font-bold text-lg leading-none"
          aria-label="Dismiss"
        >
          ×
        </button>
      </AlertDescription>
    </Alert>
  );
}
