"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  FilePlus2,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  TEMPLATE_OPTIONS,
  type ResumeSummaryItem,
  type TemplateType,
} from "@/features/document/types";
import { DashboardStats } from "./dashboard-stats";
import { ResumeCard } from "./resume-card";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? "Request failed.");
  }
  return res.json() as Promise<T>;
}

export function DashboardClient() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<"active" | "trash">("active");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [templateFilter, setTemplateFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "title">("newest");

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTemplate, setNewTemplate] = useState<TemplateType>("ats-friendly");

  const [renameTarget, setRenameTarget] = useState<ResumeSummaryItem | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<ResumeSummaryItem | null>(null);
  const [emptyTrashOpen, setEmptyTrashOpen] = useState(false);

  const activeQuery = useQuery<{ documents: ResumeSummaryItem[] }>({
    queryKey: ["documents", "active"],
    queryFn: () => fetchJson("/api/document/all"),
  });

  const trashQuery = useQuery<{ documents: ResumeSummaryItem[] }>({
    queryKey: ["documents", "trash"],
    queryFn: () => fetchJson("/api/document/trash/all"),
  });

  const invalidateDocs = () => {
    void queryClient.invalidateQueries({ queryKey: ["documents"] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: { title: string; templateType: TemplateType }) =>
      fetchJson<{ document: { documentId: string } }>("/api/document/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      invalidateDocs();
      setCreateOpen(false);
      setNewTitle("");
      router.push(`/dashboard/document/${data.document.documentId}/edit`);
    },
  });

  const renameMutation = useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      fetchJson(`/api/document/update/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      }),
    onSuccess: () => {
      invalidateDocs();
      setRenameTarget(null);
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) =>
      fetchJson(`/api/document/duplicate/${id}`, { method: "POST" }),
    onSuccess: invalidateDocs,
  });

  const trashMutation = useMutation({
    mutationFn: (id: string) =>
      fetchJson(`/api/document/delete/${id}`, { method: "PATCH" }),
    onSuccess: invalidateDocs,
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) =>
      fetchJson(`/api/document/restore/${id}`, { method: "PATCH" }),
    onSuccess: invalidateDocs,
  });

  const permanentDeleteMutation = useMutation({
    mutationFn: (id: string) =>
      fetchJson(`/api/document/permanent/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      invalidateDocs();
      setDeleteTarget(null);
    },
  });

  const emptyTrashMutation = useMutation({
    mutationFn: () =>
      fetchJson("/api/document/empty-trash", { method: "DELETE" }),
    onSuccess: () => {
      invalidateDocs();
      setEmptyTrashOpen(false);
    },
  });

  const activeItems = useMemo(
    () => activeQuery.data?.documents ?? [],
    [activeQuery.data?.documents]
  );
  const trashItems = useMemo(
    () => trashQuery.data?.documents ?? [],
    [trashQuery.data?.documents]
  );

  const visibleItems = useMemo(() => {
    const source = tab === "active" ? activeItems : trashItems;
    const q = searchQuery.trim().toLowerCase();
    const filtered = source.filter((item) => {
      const matchesTitle = !q || item.title.toLowerCase().includes(q);
      const matchesTemplate =
        templateFilter === "all" || item.templateType === templateFilter;
      return matchesTitle && matchesTemplate;
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === "title") return a.title.localeCompare(b.title);
      const diff =
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      return sortOrder === "newest" ? diff : -diff;
    });
  }, [tab, activeItems, trashItems, searchQuery, templateFilter, sortOrder]);

  const currentQuery = tab === "active" ? activeQuery : trashQuery;

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Resumes
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage, duplicate, and export your resumes as selectable-text PDFs.
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New resume
        </Button>
      </div>

      {/* Stats */}
      <DashboardStats items={activeItems} />

      {/* Tabs + Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab("active")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                tab === "active"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Active ({activeItems.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("trash")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                tab === "trash"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Trash ({trashItems.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {tab === "trash" && trashItems.length > 0 ? (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setEmptyTrashOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                Empty trash
              </Button>
            ) : null}

            <div className="inline-flex rounded-md border border-border p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`rounded p-1.5 cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`rounded p-1.5 cursor-pointer ${
                  viewMode === "list"
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resumes by title..."
              className="pl-9"
              aria-label="Search resumes"
            />
          </div>

          <select
            value={templateFilter}
            onChange={(e) => setTemplateFilter(e.target.value)}
            className="h-10 rounded-md border border-input bg-white px-3 text-sm text-foreground"
            aria-label="Filter by template"
          >
            <option value="all">All templates</option>
            {TEMPLATE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(e.target.value as "newest" | "oldest" | "title")
            }
            className="h-10 rounded-md border border-input bg-white px-3 text-sm text-foreground"
            aria-label="Sort resumes"
          >
            <option value="newest">Last modified (newest)</option>
            <option value="oldest">Last modified (oldest)</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Content states */}
      {currentQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-xl border border-border bg-slate-200/70"
            />
          ))}
        </div>
      ) : currentQuery.isError ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-10 text-center">
          <AlertCircle className="h-8 w-8 text-red-600" />
          <p className="mt-2 font-medium text-red-800">
            Could not load resumes
          </p>
          <p className="mt-1 text-sm text-red-700">
            {currentQuery.error.message}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => void currentQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FilePlus2 className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            {tab === "trash"
              ? "Trash is empty"
              : searchQuery || templateFilter !== "all"
                ? "No matching resumes"
                : "No resumes yet"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {tab === "trash"
              ? "Deleted resumes will appear here until you restore or permanently delete them."
              : searchQuery || templateFilter !== "all"
                ? "Try clearing your search or template filter."
                : "Create your first resume and download it as an ATS-friendly PDF in minutes."}
          </p>
          {tab === "active" && !searchQuery && templateFilter === "all" ? (
            <Button className="mt-4" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Create your first resume
            </Button>
          ) : null}
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              : "flex flex-col gap-3"
          }
        >
          {visibleItems.map((doc) => (
            <ResumeCard
              key={doc.documentId}
              doc={doc}
              viewMode={viewMode}
              isTrash={tab === "trash"}
              onRename={(d) => {
                setRenameTarget(d);
                setRenameValue(d.title);
              }}
              onDuplicate={(d) => duplicateMutation.mutate(d.documentId)}
              onMoveToTrash={(d) => trashMutation.mutate(d.documentId)}
              onRestore={(d) => restoreMutation.mutate(d.documentId)}
              onPermanentDelete={(d) => setDeleteTarget(d)}
            />
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create a new resume"
        description="Pick a title and starting template. You can switch templates anytime."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({
              title: newTitle.trim() || "Untitled Resume",
              templateType: newTemplate,
            });
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="new-resume-title">Resume title</Label>
            <Input
              id="new-resume-title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Software Engineer Resume"
              maxLength={120}
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-resume-template">Template</Label>
            <select
              id="new-resume-template"
              value={newTemplate}
              onChange={(e) => setNewTemplate(e.target.value as TemplateType)}
              className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
            >
              {TEMPLATE_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label} — {t.bestFor}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Create &amp; edit
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Rename Dialog */}
      <Dialog
        open={Boolean(renameTarget)}
        onOpenChange={(open) => {
          if (!open) setRenameTarget(null);
        }}
        title="Rename resume"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!renameTarget || !renameValue.trim()) return;
            renameMutation.mutate({
              id: renameTarget.documentId,
              title: renameValue.trim(),
            });
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="rename-title">New title</Label>
            <Input
              id="rename-title"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              maxLength={120}
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRenameTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={renameMutation.isPending || !renameValue.trim()}
            >
              Save name
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Permanent Delete Confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete resume permanently?"
        description={`"${deleteTarget?.title ?? ""}" and all its sections will be deleted forever. This cannot be undone.`}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={permanentDeleteMutation.isPending}
            onClick={() => {
              if (deleteTarget) {
                permanentDeleteMutation.mutate(deleteTarget.documentId);
              }
            }}
          >
            {permanentDeleteMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            Delete forever
          </Button>
        </div>
      </Dialog>

      {/* Empty Trash Confirmation */}
      <Dialog
        open={emptyTrashOpen}
        onOpenChange={setEmptyTrashOpen}
        title="Empty trash?"
        description={`All ${trashItems.length} resume(s) in Trash will be deleted forever. This cannot be undone.`}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setEmptyTrashOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={emptyTrashMutation.isPending}
            onClick={() => emptyTrashMutation.mutate()}
          >
            {emptyTrashMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            Empty trash
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
