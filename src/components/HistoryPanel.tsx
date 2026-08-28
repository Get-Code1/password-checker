"use client";

import { historyToCsv, type HistoryEntry } from "@/lib/storage";

interface HistoryPanelProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  history: HistoryEntry[];
  onClear: () => void;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function HistoryPanel({ enabled, onToggle, history, onClear }: HistoryPanelProps) {
  const handleExport = () => {
    const csv = historyToCsv(history);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `password-history-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-accent"
        />
        <span>
          Save a history of recently generated values
          <span className="block text-xs text-foreground/60">
            Off by default. History stays in this browser only and is never
            sent anywhere.
          </span>
        </span>
      </label>

      {enabled &&
        (history.length === 0 ? (
          <p className="text-sm text-foreground/60">
            No history yet — generate something to see it here.
          </p>
        ) : (
          <div>
            <ul className="flex flex-col gap-2">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-background px-3 py-2 text-sm"
                >
                  <span className="break-all font-mono">{entry.value}</span>
                  <span className="shrink-0 text-xs text-foreground/60">
                    {formatTime(entry.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-background"
              >
                Export history
              </button>
              <button
                type="button"
                onClick={onClear}
                className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-background"
              >
                Clear history
              </button>
            </div>
            <p className="mt-2 text-xs text-foreground/60">
              The exported file contains these passwords in plain text — it
              leaves your browser as a download, so store or delete it
              carefully.
            </p>
          </div>
        ))}
    </div>
  );
}
