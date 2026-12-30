"use client";

import { Eye, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AtsReportItem } from "@/features/ats/types";
import { formatRelativeDate } from "@/lib/utils";

interface AtsHistoryProps {
  reports: AtsReportItem[];
  isLoading: boolean;
  activeReportId: string | null;
  onSelect: (report: AtsReportItem) => void;
  onDelete: (reportId: string) => void;
}

export function AtsHistory({
  reports,
  isLoading,
  activeReportId,
  onSelect,
  onDelete,
}: AtsHistoryProps) {
  return (
    <div className="rounded-xl border border-border bg-white p-5 shadow-xs">
      <h2 className="text-base font-semibold text-slate-900">
        Analysis history
      </h2>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Past ATS reports saved to your account.
      </p>

      <div className="mt-4 space-y-2">
        {isLoading ? (
          <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
        ) : reports.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-muted-foreground">
            No saved reports yet.
          </p>
        ) : (
          reports.map((r) => (
            <div
              key={r.reportId}
              className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${
                activeReportId === r.reportId
                  ? "border-primary bg-accent/50"
                  : "border-border bg-white"
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">
                  {r.resumeTitle}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {r.jobTitle || "General Role"} ·{" "}
                  {formatRelativeDate(r.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Badge
                  variant={
                    r.overallScore >= 75
                      ? "success"
                      : r.overallScore >= 50
                        ? "warning"
                        : "destructive"
                  }
                >
                  {r.overallScore}%
                </Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onSelect(r)}
                  aria-label="View report"
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(r.reportId)}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  aria-label="Delete report"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
