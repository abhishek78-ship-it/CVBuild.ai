import { CheckCircle2, Clock, FileEdit, Files } from "lucide-react";
import type { ResumeSummaryItem } from "@/features/document/types";
import { formatRelativeDate } from "@/lib/utils";

export function DashboardStats({ items }: { items: ResumeSummaryItem[] }) {
  const total = items.length;
  const completed = items.filter((d) => d.status === "completed").length;
  const drafts = total - completed;
  const lastEdited = items[0]?.updatedAt
    ? formatRelativeDate(items[0].updatedAt)
    : "—";

  const stats = [
    { label: "Total Resumes", value: String(total), icon: Files, color: "text-blue-600 bg-blue-50" },
    { label: "Completed", value: String(completed), icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
    { label: "Drafts", value: String(drafts), icon: FileEdit, color: "text-amber-600 bg-amber-50" },
    { label: "Last Edited", value: lastEdited, icon: Clock, color: "text-slate-600 bg-slate-100" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 shadow-xs"
          >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-muted-foreground">
                {stat.label}
              </p>
              <p className="truncate text-lg font-bold text-slate-900">
                {stat.value}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
