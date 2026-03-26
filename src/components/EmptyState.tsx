"use client";

type EmptyStateProps = {
  reason: "no-data" | "no-match";
  onLoadMock?: () => void;
  onResetFilters?: () => void;
};

export function EmptyState({ reason, onLoadMock, onResetFilters }: EmptyStateProps) {
  if (reason === "no-data") {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4">📂</div>
        <h2 className="text-xl font-semibold text-gray-200 mb-2">No sessions found</h2>
        <p className="text-gray-400 mb-6 max-w-sm">
          No Claude session files were found in <code className="text-green-400">~/.claude/projects/</code>.
          You can explore the dashboard with mock data.
        </p>
        {onLoadMock && (
          <button
            onClick={onLoadMock}
            className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-md font-medium transition-colors"
          >
            Load mock data
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-6xl mb-4">🔍</div>
      <h2 className="text-xl font-semibold text-gray-200 mb-2">No matches</h2>
      <p className="text-gray-400 mb-6 max-w-sm">
        No sessions match the current filters. Try widening your search.
      </p>
      {onResetFilters && (
        <button
          onClick={onResetFilters}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md font-medium transition-colors"
        >
          Reset filters
        </button>
      )}
    </div>
  );
}
