"use client";

import Link from "next/link";
import {
  Copy,
  Edit3,
  Globe,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  TEMPLATE_OPTIONS,
  type ResumeSummaryItem,
} from "@/features/document/types";
import { formatRelativeDate } from "@/lib/utils";

interface ResumeCardProps {
  doc: ResumeSummaryItem;
  viewMode: "grid" | "list";
  isTrash?: boolean;
  onRename: (doc: ResumeSummaryItem) => void;
  onDuplicate: (doc: ResumeSummaryItem) => void;
  onMoveToTrash: (doc: ResumeSummaryItem) => void;
  onRestore: (doc: ResumeSummaryItem) => void;
  onPermanentDelete: (doc: ResumeSummaryItem) => void;
}

function ResumeThumbnail({ doc }: { doc: ResumeSummaryItem }) {
  const isDark = doc.templateType === "executive";
  const isModern = doc.templateType === "modern";
  const accent = doc.themeColor || "#2563eb";

  return (
    <div
      className={`relative aspect-[210/250] w-full overflow-hidden rounded-t-xl border-b border-border p-3 transition-transform duration-200 ${
        isDark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900"
      }`}
    >
      {isModern ? (
        <div className="flex h-full overflow-hidden rounded border border-slate-200/80">
          <div className="w-1/3 p-2" style={{ backgroundColor: accent }}>
            <div className="h-2.5 w-4/5 rounded-xs bg-white/80" />
            <div className="mt-1.5 h-1.5 w-3/5 rounded-xs bg-white/50" />
            <div className="mt-4 space-y-1.5">
              <div className="h-1 w-full rounded-xs bg-white/40" />
              <div className="h-1 w-4/5 rounded-xs bg-white/40" />
              <div className="h-1 w-3/5 rounded-xs bg-white/40" />
            </div>
          </div>
          <div className="flex-1 bg-white p-2.5">
            <p className="truncate text-[10px] font-bold text-slate-800">
              {doc.fullName || "Your Name"}
            </p>
            <p className="truncate text-[8px] text-slate-500">
              {doc.jobTitle || "Job Title"}
            </p>
            <div className="mt-3 space-y-1.5">
              <div className="h-1.5 w-1/3 rounded-xs bg-slate-300" />
              <div className="h-1 w-full rounded-xs bg-slate-200" />
              <div className="h-1 w-5/6 rounded-xs bg-slate-200" />
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="h-1.5 w-1/3 rounded-xs bg-slate-300" />
              <div className="h-1 w-full rounded-xs bg-slate-200" />
              <div className="h-1 w-4/6 rounded-xs bg-slate-200" />
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`flex h-full flex-col rounded border p-3 ${
            isDark ? "border-slate-700 bg-slate-800/80" : "border-slate-200/80 bg-white"
          }`}
        >
          <div
            className="mb-2 h-1 w-12 rounded-full"
            style={{ backgroundColor: accent }}
          />
          <p
            className={`truncate text-[11px] font-bold ${
              isDark ? "text-white" : "text-slate-900"
            }`}
          >
            {doc.fullName || "Your Name"}
          </p>
          <p
            className={`truncate text-[8.5px] ${
              isDark ? "text-slate-300" : "text-slate-500"
            }`}
          >
            {doc.jobTitle || "Target Role"}
          </p>
          <div className="my-2.5 h-px w-full bg-slate-200/70" />
          <div className="space-y-1.5">
            <div
              className="h-1.5 w-1/3 rounded-xs"
              style={{ backgroundColor: accent, opacity: 0.7 }}
            />
            <div className={`h-1 w-full rounded-xs ${isDark ? "bg-slate-600" : "bg-slate-200"}`} />
            <div className={`h-1 w-11/12 rounded-xs ${isDark ? "bg-slate-600" : "bg-slate-200"}`} />
            <div className={`h-1 w-3/4 rounded-xs ${isDark ? "bg-slate-600" : "bg-slate-200"}`} />
          </div>
          <div className="mt-3 space-y-1.5">
            <div
              className="h-1.5 w-2/5 rounded-xs"
              style={{ backgroundColor: accent, opacity: 0.7 }}
            />
            <div className={`h-1 w-full rounded-xs ${isDark ? "bg-slate-600" : "bg-slate-200"}`} />
            <div className={`h-1 w-5/6 rounded-xs ${isDark ? "bg-slate-600" : "bg-slate-200"}`} />
          </div>
        </div>
      )}
    </div>
  );
}

export function ResumeCard({
  doc,
  viewMode,
  isTrash = false,
  onRename,
  onDuplicate,
  onMoveToTrash,
  onRestore,
  onPermanentDelete,
}: ResumeCardProps) {
  const templateLabel =
    TEMPLATE_OPTIONS.find((t) => t.value === doc.templateType)?.label ??
    doc.templateType;

  if (viewMode === "list") {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 shadow-xs transition-colors hover:border-slate-300 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="h-12 w-10 shrink-0 rounded border border-border"
            style={{ backgroundColor: doc.themeColor || "#2563eb", opacity: 0.85 }}
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-slate-900">
                {doc.title}
              </h3>
              <Badge variant={doc.status === "completed" ? "success" : "secondary"}>
                {doc.status === "completed" ? "Completed" : "Draft"}
              </Badge>
              {doc.isPublic && !isTrash ? (
                <Badge variant="outline" className="gap-1">
                  <Globe className="h-3 w-3" />
                  Shared
                </Badge>
              ) : null}
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {templateLabel} · Updated {formatRelativeDate(doc.updatedAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isTrash ? (
            <>
              <Button size="sm" variant="outline" onClick={() => onRestore(doc)}>
                <RotateCcw className="h-3.5 w-3.5" />
                Restore
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => onPermanentDelete(doc)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete forever
              </Button>
            </>
          ) : (
            <>
              <Link href={`/dashboard/document/${doc.documentId}/edit`}>
                <Button size="sm">
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </Link>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onRename(doc)}
                aria-label="Rename resume"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDuplicate(doc)}
                aria-label="Duplicate resume"
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onMoveToTrash(doc)}
                aria-label="Move to trash"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white shadow-xs transition-all hover:border-slate-300 hover:shadow-sm">
      {isTrash ? (
        <ResumeThumbnail doc={doc} />
      ) : (
        <Link href={`/dashboard/document/${doc.documentId}/edit`} className="block">
          <ResumeThumbnail doc={doc} />
        </Link>
      )}

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-sm font-semibold text-slate-900">
            {doc.title}
          </h3>
          <Badge variant={doc.status === "completed" ? "success" : "secondary"}>
            {doc.status === "completed" ? "Completed" : "Draft"}
          </Badge>
        </div>
        <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
          <span className="truncate">{templateLabel}</span>
          <span className="shrink-0">{formatRelativeDate(doc.updatedAt)}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {isTrash ? (
            <>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => onRestore(doc)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restore
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="flex-1"
                onClick={() => onPermanentDelete(doc)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </>
          ) : (
            <>
              <Link
                href={`/dashboard/document/${doc.documentId}/edit`}
                className="flex-1"
              >
                <Button size="sm" className="w-full">
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </Link>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onRename(doc)}
                aria-label="Rename resume"
                title="Rename"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDuplicate(doc)}
                aria-label="Duplicate resume"
                title="Duplicate"
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onMoveToTrash(doc)}
                aria-label="Move to trash"
                title="Move to trash"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
